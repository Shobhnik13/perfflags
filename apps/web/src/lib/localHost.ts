const localHostnames = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);

export function isLocalHost(hostHeader: string | null): boolean {
  if (!hostHeader) {
    return false;
  }

  const hostname = hostHeader.startsWith('[') ? hostHeader.slice(0, hostHeader.indexOf(']') + 1) : (hostHeader.split(':')[0] ?? '');

  return localHostnames.has(hostname);
}
