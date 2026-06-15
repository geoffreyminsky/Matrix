import { createContext, useContext, useMemo, useState } from 'react'
import type {
  CreateFilmApiStatus,
  CreateFilmTabId,
  FrontendBackgroundMapping,
  FrontendCharacter,
  FrontendExpressionMapping,
  FrontendProject,
  FrontendScene,
  FilmAssemblyState,
} from '../hooks/createFilm.types'

type CreateFilmState = {
  projectId: string | null
  title: string
  story: string
  characters: FrontendCharacter[]
  scenes: FrontendScene[]
  backgrounds: FrontendBackgroundMapping[]
  expressions: FrontendExpressionMapping[]
  filmAssembly: FilmAssemblyState | null
  activeTab: CreateFilmTabId
  status: CreateFilmApiStatus
  uploadProgressByFile: Record<string, number>
}

type CreateFilmContextValue = {
  state: CreateFilmState
  updateState: (patch: Partial<CreateFilmState>) => void
  setProjectFromApi: (project: FrontendProject) => void
}

const INITIAL_STATE: CreateFilmState = {
  projectId: null,
  title: '',
  story: '',
  characters: [],
  scenes: [],
  backgrounds: [],
  expressions: [],
  filmAssembly: null,
  activeTab: 'story',
  status: { kind: 'idle', message: 'Ready' },
  uploadProgressByFile: {},
}

const GlobalContextToCreateFilm = createContext<CreateFilmContextValue | null>(null)

function mapProjectToState(project: FrontendProject): Partial<CreateFilmState> {
  return {
    projectId: project.id,
    title: project.title,
    story: project.story,
    characters: project.characters,
    scenes: project.scenes,
    backgrounds: project.backgrounds,
    expressions: project.expressions,
    filmAssembly: project.filmAssembly ?? null,
  }
}

function GlobalProviderToCreateFilm({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CreateFilmState>(INITIAL_STATE)

  const value = useMemo<CreateFilmContextValue>(
    () => ({
      state,
      updateState: (patch) => {
        setState((prev) => ({ ...prev, ...patch }))
      },
      setProjectFromApi: (project) => {
        setState((prev) => ({ ...prev, ...mapProjectToState(project) }))
      },
    }),
    [state],
  )

  return <GlobalContextToCreateFilm.Provider value={value}>{children}</GlobalContextToCreateFilm.Provider>
}

function useGlobalContextToCreateFilm() {
  const context = useContext(GlobalContextToCreateFilm)
  if (!context) {
    throw new Error('useGlobalContextToCreateFilm must be used inside GlobalProviderToCreateFilm')
  }
  return context
}

export { useGlobalContextToCreateFilm, GlobalProviderToCreateFilm, type CreateFilmState }
