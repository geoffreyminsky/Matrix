import type { LucideIcon } from 'lucide-react'
import {
  ArrowLeft,
  BookOpenText,
  Clapperboard,
  Layers3,
  Play,
  Sparkles,
  Users,
  Video,
  Waves,
} from 'lucide-react'
import { Link } from 'react-router-dom'

type TutorialBlock = {
  title: string
  description: string
  Icon: LucideIcon
  steps: string[]
}

const tutorialBlocks: TutorialBlock[] = [
  {
    title: 'Story Upload',
    description: 'Learn how to upload your story text and extract character names automatically.',
    Icon: BookOpenText,
    steps: [
      "Navigate to the 'Create Your Film' section on the homepage",
      "Select the 'Story Text' tab",
      'Paste or type your story text (minimum 50 characters)',
      "Click 'Extract Characters' to automatically detect character names",
      'Save your story to your account for future use',
    ],
  },
  {
    title: 'Character Mapping',
    description: 'Map character names from your story to specific images for consistent video generation.',
    Icon: Users,
    steps: [
      "After extracting characters, you'll see the Character Mapping panel",
      'Click on each character to upload an image (up to 20 images supported)',
      'The AI will match characters to their assigned images throughout the video',
      'Configure voice profiles, language, and lip-sync options',
      "Click 'Generate Video' when all characters are mapped",
    ],
  },
  {
    title: 'Background Mapping',
    description: 'Create stunning background scenes with or without characters.',
    Icon: Layers3,
    steps: [
      'Navigate to the Background Mapping section',
      'Upload background images or videos (up to 20 files)',
      "Toggle 'Include character' if you want characters in the scene",
      'Add a description of your desired scene',
      'Generate and save your background video',
    ],
  },
  {
    title: 'Expressions Mapping',
    description: 'Assign emotions and expressions to characters for dynamic scenes.',
    Icon: Sparkles,
    steps: [
      'Go to the Expressions Mapping section',
      "Enter a character name and expression title (e.g., 'Happy', 'Sad')",
      'Upload images/videos showing that expression',
      'Add the expression to the character',
      'Use expression titles in double quotes in your description',
      "Include dialogue with 'Dialogue:' prefix for lip-sync",
    ],
  },
  {
    title: 'Remix Videos',
    description: 'Combine multiple videos with voice, language, and lip-sync controls.',
    Icon: Waves,
    steps: [
      'Navigate to the Remix section',
      'Upload 2-20 videos you want to combine',
      'Describe how you want to remix them',
      'Enable Voice controls to adjust age, tone, and accent',
      'Select your preferred language',
      'Enable Lip Sync to synchronize character lips with dialogue',
      'Generate and save your remixed video',
    ],
  },
  {
    title: 'Video Output',
    description: 'Generate original videos using your uploaded content.',
    Icon: Video,
    steps: [
      'Navigate to the Video Output section',
      'Upload images or videos (up to 20 files)',
      'The output will maintain the same texture and format as your content',
      'Add a description for what you want to generate',
      'Select duration and style options',
      'Configure voice, language, and lip-sync settings',
      'Generate and save your video',
    ],
  },
  {
    title: 'Communities',
    description: 'Create and join communities to share your content.',
    Icon: Users,
    steps: [
      "Click on 'Communities' in the navigation",
      'Browse existing communities or create your own',
      'Upload posts with images/videos',
      'Add captions and location tags to your posts',
      'View when communities were created and post timestamps',
      'Use the Translate feature for non-English captions',
    ],
  },
]

function TutorialCard({ title, description, Icon, steps }: TutorialBlock) {
  return (
    <article className="rounded-xl border border-slate-800 bg-slate-900/70 px-6 py-5 shadow-[0_0_20px_rgba(5,12,25,.2)]">
      <header className="mb-3">
        <h2 className="inline-flex items-center gap-3 text-[2rem] font-semibold leading-none text-slate-100">
          <span className="inline-flex rounded-lg bg-blue-500/20 p-2 text-blue-300">
            <Icon size={17} />
          </span>
          {title}
        </h2>
        <div className="mt-2 mx-10 text-base text-slate-400">{description}</div>
      </header>
      <ol className="space-y-2.5 my-4">
        {steps.map((step, index) => (
          <li key={step} className="flex mx-10 items-start gap-2 text-sm text-slate-300">
            <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-[11px] font-semibold text-blue-300">
              {index + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </article>
  )
}

export function TutorialPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-28 pt-8 md:px-8">
      <Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200">
        <ArrowLeft size={14} />
        Back to Home
      </Link>

      <h1 className="mt-3 text-[3.6rem] font-bold tracking-tight text-cyan-400">Tutorial</h1>
      <p className="mt-3 text-[1.35rem] text-slate-400">
        Learn how to use Matrix to create amazing AI-generated videos from your stories.
      </p>

      <div className="mt-8 space-y-5">
        {tutorialBlocks.map((block) => (
          <TutorialCard key={block.title} {...block} />
        ))}
      </div>

      <div className="mt-10 flex justify-center">
        <button className="inline-flex items-center gap-2 rounded-lg bg-blue-500 px-8 py-3 text-sm font-semibold text-white transition hover:bg-blue-400">
          <Clapperboard size={16} />
          Start Creating
          <Play size={14} />
        </button>
      </div>
    </section>
  )
}
