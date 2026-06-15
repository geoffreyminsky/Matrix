import { mkdir, writeFile, rm } from 'fs/promises'
import { join } from 'path'
import { tmpdir } from 'os'
import { spawn } from 'child_process'
import { env } from '../config/env'
import { uploadToCloudinary } from './upload.service'

async function downloadFile(url: string, dest: string): Promise<void> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Failed to download clip (${response.status}): ${url}`)
  }
  const buffer = Buffer.from(await response.arrayBuffer())
  await writeFile(dest, buffer)
}

function runFfmpeg(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(env.ffmpegPath, args, { stdio: ['ignore', 'pipe', 'pipe'] })
    let stderr = ''
    child.stderr?.on('data', (chunk: Buffer) => {
      stderr += chunk.toString()
    })
    child.on('error', (error) => {
      reject(new Error(`FFmpeg not found. Install FFmpeg and set FFMPEG_PATH if needed. ${error.message}`))
    })
    child.on('close', (code) => {
      if (code === 0) {
        resolve()
        return
      }
      reject(new Error(`FFmpeg exited with code ${code}. ${stderr.slice(-500)}`))
    })
  })
}

export async function assembleSceneVideos(
  videoUrls: string[],
  projectId: string,
  clipDurationSeconds: number,
): Promise<{ finalFilmUrl: string; totalDurationSeconds: number }> {
  if (videoUrls.length === 0) {
    throw new Error('No scene videos to assemble.')
  }

  const workDir = join(tmpdir(), `matrix-film-${projectId}-${Date.now()}`)
  await mkdir(workDir, { recursive: true })

  try {
    const clipPaths: string[] = []
    for (let index = 0; index < videoUrls.length; index++) {
      const clipPath = join(workDir, `clip_${String(index).padStart(4, '0')}.mp4`)
      await downloadFile(videoUrls[index], clipPath)
      clipPaths.push(clipPath)
    }

    const listPath = join(workDir, 'concat.txt')
    const listBody = clipPaths.map((clipPath) => `file '${clipPath.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`).join('\n')
    await writeFile(listPath, listBody, 'utf8')

    const outputPath = join(workDir, 'final.mp4')
    await runFfmpeg([
      '-y',
      '-f',
      'concat',
      '-safe',
      '0',
      '-i',
      listPath,
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      '23',
      '-c:a',
      'aac',
      '-movflags',
      '+faststart',
      outputPath,
    ])

    const uploaded = await uploadToCloudinary({
      projectId,
      flow: 'final-film',
      filePath: outputPath,
      originalName: 'final-film.mp4',
    })

    return {
      finalFilmUrl: uploaded.assetUrl,
      totalDurationSeconds: videoUrls.length * clipDurationSeconds,
    }
  } finally {
    await rm(workDir, { recursive: true, force: true })
  }
}
