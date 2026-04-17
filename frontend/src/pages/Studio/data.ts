import type { LucideIcon } from 'lucide-react'
import { Clapperboard, Mic2, Radio, Tv, Video, Volume2, WandSparkles } from 'lucide-react'

export type StudioTabId = 'edit' | 'license' | 'broadcast'

export type StudioTool = {
  title: string
  description: string
  Icon: LucideIcon
}

export type LicensePlan = {
  name: string
  price: string
  features: string[]
  highlighted?: boolean
}

export type Channel = {
  name: string
  status: 'Connected' | 'Connect'
}

export const studioTools: StudioTool[] = [
  {
    title: 'Video Editor',
    description: 'Advanced timeline editing with transitions, effects, and color grading.',
    Icon: Video,
  },
  {
    title: 'AI Enhancement',
    description: 'Upscale, denoise, and enhance your generated content.',
    Icon: WandSparkles,
  },
  {
    title: 'Audio Mixer',
    description: 'Add soundtracks, voiceovers, and sound effects.',
    Icon: Volume2,
  },
]

export const studioTabs: Array<{ id: StudioTabId; label: string; Icon: LucideIcon }> = [
  { id: 'edit', label: 'Edit', Icon: Clapperboard },
  { id: 'license', label: 'License', Icon: Mic2 },
  { id: 'broadcast', label: 'Broadcast', Icon: Radio },
]

export const licensePlans: LicensePlan[] = [
  {
    name: 'Personal Use',
    price: 'Free',
    features: ['Non-commercial use', 'Social media sharing', 'Personal projects'],
  },
  {
    name: 'Commercial',
    price: '$49/video',
    features: ['Commercial rights', 'Unlimited distribution', 'Monetization allowed'],
    highlighted: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    features: ['Full ownership', 'White-label rights', 'Priority support'],
  },
]

export const channels: Channel[] = [
  { name: 'YouTube', status: 'Connected' },
  { name: 'Vimeo', status: 'Connect' },
  { name: 'Netflix', status: 'Connect' },
  { name: 'Amazon Prime', status: 'Connect' },
  { name: 'Matrix', status: 'Connect' },
]

export const schedulingDescription = 'Schedule your content releases across multiple platforms.'

export const broadcastIcon = Tv
