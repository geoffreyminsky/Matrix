import type { NextFunction, Request, Response } from 'express'
import { env } from '../config/env'

const hits = new Map<string, { count: number; windowStart: number }>()
const WINDOW_MS = 60_000

export function basicRateLimit(req: Request, res: Response, next: NextFunction) {
  const key = req.ip || req.socket.remoteAddress || 'unknown'
  const now = Date.now()
  const current = hits.get(key)

  if (!current || now - current.windowStart > WINDOW_MS) {
    hits.set(key, { count: 1, windowStart: now })
    return next()
  }

  if (current.count >= env.maxRequestsPerMinute) {
    return res.status(429).json({
      ok: false,
      message: `Rate limit exceeded. Max ${env.maxRequestsPerMinute} requests/minute.`,
    })
  }

  current.count += 1
  hits.set(key, current)
  return next()
}

