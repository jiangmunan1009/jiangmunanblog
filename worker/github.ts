export interface GitHubEnv {
  GITHUB_TOKEN?: string;
  GITHUB_REPO?: string;
  GITHUB_BRANCH?: string;
}

export interface RepoConfig {
  repo: string;
  branch: string;
}

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function repoConfig(env: GitHubEnv): RepoConfig {
  return {
    repo: env.GITHUB_REPO || 'jiangmunan1009/jiangmunanblog',
    branch: env.GITHUB_BRANCH || 'main',
  };
}

function encodePath(path: string): string {
  return path
    .split('/')
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

function encodeBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function decodeBase64(base64: string): string {
  const binary = atob(base64.replace(/\s+/g, ''));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

async function ghFetch(env: GitHubEnv, path: string, init: RequestInit = {}): Promise<Response> {
  if (!env.GITHUB_TOKEN) throw new HttpError(503, '未配置 GITHUB_TOKEN');
  const { repo } = repoConfig(env);
  return fetch(`https://api.github.com/repos/${repo}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'jn-blog-admin',
      ...(init.headers || {}),
    },
  });
}

async function ghError(res: Response): Promise<HttpError> {
  let detail = '';
  try {
    const data = (await res.json()) as { message?: string };
    detail = data.message || '';
  } catch {
    detail = '';
  }
  if (res.status === 401) return new HttpError(502, 'GitHub 令牌无效或已过期');
  if (res.status === 403) return new HttpError(502, `GitHub 拒绝访问：${detail || '权限不足或触发限流'}`);
  if (res.status === 404) return new HttpError(404, `GitHub 资源不存在：${detail || 'not found'}`);
  return new HttpError(502, `GitHub API 错误（HTTP ${res.status}）${detail ? `：${detail}` : ''}`);
}

export interface GitHubFile {
  content: string;
  sha: string;
}

export interface GitHubDirEntry {
  name: string;
  path: string;
  sha: string;
}

export async function getFile(env: GitHubEnv, path: string): Promise<GitHubFile | null> {
  const { branch } = repoConfig(env);
  const res = await ghFetch(env, `/contents/${encodePath(path)}?ref=${encodeURIComponent(branch)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw await ghError(res);
  const data = (await res.json()) as {
    type?: string;
    content?: string;
    sha?: string;
  };
  if (Array.isArray(data) || data.type !== 'file') return null;
  return {
    content: decodeBase64(data.content || ''),
    sha: data.sha || '',
  };
}

export async function listDir(env: GitHubEnv, dir: string): Promise<GitHubDirEntry[]> {
  const { branch } = repoConfig(env);
  const res = await ghFetch(env, `/contents/${encodePath(dir)}?ref=${encodeURIComponent(branch)}`);
  if (res.status === 404) return [];
  if (!res.ok) throw await ghError(res);
  const data = (await res.json()) as Array<{ type?: string; name?: string; path?: string; sha?: string }>;
  if (!Array.isArray(data)) return [];
  return data
    .filter((entry) => entry.type === 'file' && typeof entry.name === 'string' && typeof entry.path === 'string')
    .map((entry) => ({ name: entry.name!, path: entry.path!, sha: entry.sha || '' }));
}

export async function putFile(
  env: GitHubEnv,
  path: string,
  content: string,
  message: string,
  sha?: string,
): Promise<void> {
  const { branch } = repoConfig(env);
  const body: Record<string, unknown> = {
    message,
    content: encodeBase64(content),
    branch,
  };
  if (sha) body.sha = sha;

  const res = await ghFetch(env, `/contents/${encodePath(path)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (res.status === 409 || res.status === 422) {
    throw new HttpError(409, '文件已在别处被修改，请刷新后重试');
  }
  if (!res.ok) throw await ghError(res);
}

export async function deleteFile(env: GitHubEnv, path: string, sha: string, message: string): Promise<void> {
  const { branch } = repoConfig(env);
  const res = await ghFetch(env, `/contents/${encodePath(path)}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, sha, branch }),
  });
  if (res.status === 409 || res.status === 422) {
    throw new HttpError(409, '文件已在别处被修改，请刷新后重试');
  }
  if (!res.ok) throw await ghError(res);
}
