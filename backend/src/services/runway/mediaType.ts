const VIDEO_EXTENSIONS = ['.mp4', '.mov', '.webm', '.mkv', '.avi', '.m4v']
const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp']

function readPathname(url: string): string {
  try {
    const parsed = new URL(url)
    return parsed.pathname.toLowerCase()
  } catch {
    return url.toLowerCase()
  }
}

export type MediaKind = 'video' | 'image' | 'unknown'

export function detectRemoteMediaKind(mediaUrl: string): MediaKind {
  const pathname = readPathname(mediaUrl)
  if (VIDEO_EXTENSIONS.some((ext) => pathname.endsWith(ext))) return 'video'
  if (IMAGE_EXTENSIONS.some((ext) => pathname.endsWith(ext))) return 'image'
  if (pathname.includes('/video/upload/')) return 'video'
  if (pathname.includes('/image/upload/')) return 'image'
  return 'unknown'
}

