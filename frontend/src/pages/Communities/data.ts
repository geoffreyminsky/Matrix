export type CommunityItem = {
  id: string
  title: string
  subtitle: string
  topic: string
  category: string
  date: string
  posts: number
  members: number
}

export type CreatorItem = {
  id: string
  name: string
  handle: string
  description: string
  followers: string
  posts: number
}

export const primaryFilters = ['All', 'Discussion', 'Research', 'Debate', 'Discover', 'Puzzle']

export const topicTags = [
  'Sci-Fi',
  'History',
  'Mythology',
  'Classics',
  'Musical',
  'Drama',
  'Thriller',
  'Documentary',
  "Children's Tales",
  'Romance',
  'Other',
]

export const communityItems: CommunityItem[] = [
  {
    id: 'global-warming',
    title: 'Global Warming',
    subtitle: 'Climate futures and adaptation storytelling',
    topic: 'discover',
    category: 'Documentary',
    date: 'Mar 28, 2026',
    posts: 0,
    members: 0,
  },
  {
    id: 'black-holes-time',
    title: 'Black Holes and Time Dimension',
    subtitle: 'Physics narratives and speculative timelines',
    topic: 'puzzle',
    category: 'Sci-Fi',
    date: 'Mar 28, 2026',
    posts: 0,
    members: 0,
  },
  {
    id: 'time-equation',
    title: "'Time' as an Equation",
    subtitle: 'Is time linear or zero?',
    topic: 'research',
    category: 'Sci-Fi',
    date: 'Feb 11, 2026',
    posts: 0,
    members: 0,
  },
]

export const trendingList = [
  { rank: '#1', title: "'Time' as an Equation", meta: '1 members · research' },
  { rank: '#2', title: 'Black Holes and Time ...', meta: '1 members · puzzle' },
  { rank: '#3', title: 'Global Warming', meta: '1 members · discover' },
]

export const creators: CreatorItem[] = [
  {
    id: 'sarah',
    name: 'Sarah Chen',
    handle: '@sarahcreates',
    description: 'Mythology enthusiast and visual storyteller',
    followers: '5,420',
    posts: 23,
  },
  {
    id: 'marcus',
    name: 'Marcus Webb',
    handle: '@marcuswebb',
    description: 'Sci-fi writer turning dreams into animations',
    followers: '12,300',
    posts: 45,
  },
  {
    id: 'elena',
    name: 'Elena Rodriguez',
    handle: '@elenarodi',
    description: 'Historical drama creator and period piece artist',
    followers: '8,000',
    posts: 18,
  },
]

export const platformStats = [
  { label: 'Active Communities', value: '3' },
  { label: 'Total Creators', value: '158K' },
  { label: 'Projects Created', value: '45.2K' },
]

export const guidelines = [
  'All posts and requests should reflect original thinking and expression.',
  'Never prompt others to violate copyright or post content without rights.',
  'Our community values meaningful contribution and respect for craft.',
  'Members are free to publish final works independently or collaborate.',
]
