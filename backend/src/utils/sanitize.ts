export function sanitizeErrorMessage(message: unknown, fallback: string): string {
  if (!message || typeof message !== 'string') return fallback

  return message
    .replace(/sk-[A-Za-z0-9_-]+/g, '***')
    .replace(/key_[A-Za-z0-9_-]+/g, '***')
    .replace(/postgres(?:ql)?:\/\/[^@\s]+@/gi, 'postgres://***:***@')
}
