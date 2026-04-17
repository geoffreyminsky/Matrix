import { Navigate, Route, Routes } from 'react-router-dom'
import { MainLayout } from './layouts/MainLayout'
import { CommunitiesPage } from './pages/CommunitiesPage'
import { FeaturesPage } from './pages/FeaturesPage'
import { HomePage } from './pages/HomePage'
import { HowItWorksPage } from './pages/HowItWorksPage'
import { MyAccountPage } from './pages/MyAccountPage'
import { PricingPage } from './pages/PricingPage'
import { StudioPage } from './pages/StudioPage'
import { TutorialPage } from './pages/TutorialPage'

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/communities" element={<CommunitiesPage />} />
        <Route path="/studio" element={<StudioPage />} />
        <Route path="/tutorial" element={<TutorialPage />} />
        <Route path="/my-account" element={<MyAccountPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default App
