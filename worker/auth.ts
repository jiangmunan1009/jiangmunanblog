// Verifies the Cloudflare Access JWT (Cf-Access-Jwt-Assertion) using the team's JWKS.
// In production every /admin request must pass through Cloudflare Access; this check
// is a second line of defense so a misconfigured Access route cannot expose the admin.

export interface AuthEnv {
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
  ADMIN_DEV_BYPASS?: string;
}

export type AuthResult =
  | { ok: true; email?: string }
  | { ok: false; status: number; error: string };

interface AccessPayload {
  aud?: string | string[];
  iss?: string;
  exp?: number;
  email?: string;
}

interface JwtHeader {
  alg?: string;
  kid?: string;
}

type CachedCerts = { keys: JsonWebKey[]; expires: number };
const certCache = new Map<string, CachedCerts>();

function base64UrlToBytes(value: string): Uint8Array {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/');
  const base64 = padded + '='.repeat((4 - (padded.length % 4)) % 4);
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function base64UrlToString(value: string): string {
  return new TextDecoder().decode(base64UrlToBytes(value));
}

function normalizeTeamDomain(raw: string): string {
  return raw.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
}

async function getCertKeys(teamDomain: string): Promise<JsonWebKey[]> {
  const now = Date.now();
  const cached = certCache.get(teamDomain);
  if (cached && cached.expires > now) return cached.keys;

  const res = await fetch(`https://${teamDomain}/cdn-cgi/access/certs`);
  if (!res.ok) throw new Error(`无法获取 Access 公钥（HTTP ${res.status}）`);
  const data = (await res.json()) as { keys?: JsonWebKey[] };
  const keys = Array.isArray(data.keys) ? data.keys : [];
  if (keys.length === 0) throw new Error('Access 公钥为空');

  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAge = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
  certCache.set(teamDomain, {
    keys,
    expires: now + Math.max(60, Math.min(maxAge, 86400)) * 1000,
  });
  return keys;
}

async function verifyJwt(token: string, env: Required<Pick<AuthEnv, 'ACCESS_TEAM_DOMAIN' | 'ACCESS_AUD'>>) {
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('JWT 格式无效');
  const [encodedHeader, encodedPayload, encodedSignature] = parts;

  let header: JwtHeader;
  let payload: AccessPayload;
  try {
    header = JSON.parse(base64UrlToString(encodedHeader)) as JwtHeader;
    payload = JSON.parse(base64UrlToString(encodedPayload)) as AccessPayload;
  } catch {
    throw new Error('JWT 内容无法解析');
  }

  if (header.alg !== 'RS256') throw new Error('不支持的 JWT 算法');

  const teamDomain = normalizeTeamDomain(env.ACCESS_TEAM_DOMAIN);
  if (payload.iss !== `https://${teamDomain}`) throw new Error('JWT 签发者不匹配');

  const audiences = Array.isArray(payload.aud) ? payload.aud : payload.aud ? [payload.aud] : [];
  if (!audiences.includes(env.ACCESS_AUD)) throw new Error('JWT 受众不匹配');

  if (typeof payload.exp !== 'number' || payload.exp * 1000 <= Date.now()) {
    throw new Error('JWT 已过期');
  }

  const keys = await getCertKeys(teamDomain);
  const candidates = header.kid ? keys.filter((key) => (key as JsonWebKey & { kid?: string }).kid === header.kid) : keys;
  const signature = base64UrlToBytes(encodedSignature);
  const signedData = new TextEncoder().encode(`${encodedHeader}.${encodedPayload}`);

  for (const jwk of candidates) {
    try {
      const key = await crypto.subtle.importKey(
        'jwk',
        jwk,
        { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
        false,
        ['verify'],
      );
      const valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, signature as BufferSource, signedData as BufferSource);
      if (valid) return payload;
    } catch {
      // try the next key
    }
  }
  throw new Error('JWT 签名校验失败');
}

export async function authenticate(request: Request, env: AuthEnv): Promise<AuthResult> {
  // Local `wrangler dev` requests have no Cloudflare edge `cf-ray` header; production requests always do.
  // This keeps a stray ADMIN_DEV_BYPASS variable from ever disabling auth on the real domain.
  const fromEdge = Boolean(request.headers.get('cf-ray'));
  if (env.ADMIN_DEV_BYPASS === 'true' && !fromEdge) {
    return { ok: true, email: 'local-dev' };
  }

  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token) {
    return { ok: false, status: 401, error: '需要登录（缺少 Cloudflare Access 凭证）' };
  }

  if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) {
    return { ok: false, status: 503, error: '后台未配置 Cloudflare Access（ACCESS_TEAM_DOMAIN / ACCESS_AUD）' };
  }

  try {
    const payload = await verifyJwt(token, {
      ACCESS_TEAM_DOMAIN: env.ACCESS_TEAM_DOMAIN,
      ACCESS_AUD: env.ACCESS_AUD,
    });
    return { ok: true, email: typeof payload.email === 'string' ? payload.email : undefined };
  } catch (error) {
    return {
      ok: false,
      status: 403,
      error: error instanceof Error ? error.message : 'Access 鉴权失败',
    };
  }
}
