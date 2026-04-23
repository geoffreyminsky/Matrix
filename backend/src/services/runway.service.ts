import type { GenerateResponse } from '../types/generation'
import {  } from './runway/image'
import { generateVideoWithRunway as generateVideoWithRunwayImpl, type RunwayVideoInput } from './runway/video'



export async function generateWithRunway(input: RunwayVideoInput): Promise<string> {
  return generateVideoWithRunwayImpl(input)
}
