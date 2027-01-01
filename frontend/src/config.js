export const API_BASE = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? '' : 'https://brainbox-backend-vmai.onrender.com')
).replace(/\/+$/, '');

export function apiUrl(path) {
  if (!path) return API_BASE;
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE}${normalized}`;
}

export const STUDIO_URL = import.meta.env.VITE_X86_STUDIO_URL || '/x86-studio/';
export const ANDROID_BOX_URL = '/android-box/index.html';
export const LINUX_TERMINAL_URL =
  import.meta.env.VITE_LINUX_TERMINAL_URL ||
  (import.meta.env.DEV ? 'http://localhost:4300' : 'https://brainbox-linux-terminal.onrender.com');
export const GITHUB_URL = 'https://github.com/zaidbharde/brainbox';
