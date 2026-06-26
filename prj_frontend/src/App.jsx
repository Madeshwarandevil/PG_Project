import { useEffect, useState } from 'react'
import AuthPage from './pages/AuthPage'
import ParticipantDetailsPage from './pages/ParticipantDetailsPage'
import HomePage from './pages/HomePage'
import {
  fetchCandidateProfile,
  loginCandidate,
  saveCandidateProfile,
  signupCandidate,
} from './utils/api'

const USER_STORAGE_KEY = 'ai_interview_user'
const PROFILE_STORAGE_KEY = 'ai_interview_profile'

function hasProfileData(profile) {
  return Boolean(
    profile?.interestOfWork &&
      profile?.qualification &&
      profile?.strongestLanguage &&
      profile?.experience,
  )
}

function App() {
  const [authMode, setAuthMode] = useState('login')
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem(USER_STORAGE_KEY)
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })
  const [participantDetails, setParticipantDetails] = useState(() => {
    try {
      const stored = localStorage.getItem(PROFILE_STORAGE_KEY)
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })
  const [isLoadingProfile, setIsLoadingProfile] = useState(false)
  const [backendNotice, setBackendNotice] = useState('')

  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
    } else {
      localStorage.removeItem(USER_STORAGE_KEY)
    }
  }, [user])

  useEffect(() => {
    if (participantDetails) {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(participantDetails))
    } else {
      localStorage.removeItem(PROFILE_STORAGE_KEY)
    }
  }, [participantDetails])

  useEffect(() => {
    let isActive = true

    async function syncProfileFromBackend() {
      if (!user?.email) {
        return
      }

      setIsLoadingProfile(true)
      setBackendNotice('')

      try {
        const { profile } = await fetchCandidateProfile(user.email)

        if (isActive && hasProfileData(profile)) {
          setParticipantDetails(profile)
        }
      } catch (error) {
        if (isActive && error.message !== 'Candidate not found.') {
          setBackendNotice(error.message)
        }
      } finally {
        if (isActive) {
          setIsLoadingProfile(false)
        }
      }
    }

    syncProfileFromBackend()

    return () => {
      isActive = false
    }
  }, [user?.email])

  const handleAuthSuccess = async (payload, mode) => {
    setBackendNotice('')

    const response =
      mode === 'signup'
        ? await signupCandidate(payload)
        : await loginCandidate({ email: payload.email, password: payload.password })

    setUser(response.user)
    setParticipantDetails(hasProfileData(response.profile) ? response.profile : null)
  }

  const handleSaveDetails = async (details) => {
    if (!user?.email) {
      throw new Error('User email is missing.')
    }

    setBackendNotice('')
    const { profile } = await saveCandidateProfile(user.email, details)
    setParticipantDetails(profile)
  }

  if (isLoadingProfile) {
    return (
      <main className="mx-auto my-10 w-[min(680px,calc(100%-1rem))] animate-[rise_.55s_ease-out] rounded-[30px] border border-white/60 bg-white/80 p-8 text-center shadow-[0_24px_60px_rgba(15,23,42,0.1)] backdrop-blur-xl">
        <p className="m-0 text-xs font-bold uppercase tracking-[0.16em] text-sky-700">
          Syncing
        </p>
        <h1 className="mt-3 text-3xl text-slate-900">Loading your saved profile</h1>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          We are checking the backend for your latest participant details.
        </p>
      </main>
    )
  }

  if (!user) {
    return (
      <AuthPage
        mode={authMode}
        onSwitch={() => setAuthMode((current) => (current === 'login' ? 'signup' : 'login'))}
        onAuthSuccess={handleAuthSuccess}
      />
    )
  }

  if (!participantDetails) {
    return (
      <ParticipantDetailsPage
        user={user}
        onSubmitDetails={handleSaveDetails}
        backendNotice={backendNotice}
      />
    )
  }

  return (
    <HomePage
      user={user}
      details={participantDetails}
      onUpdateDetails={handleSaveDetails}
      backendNotice={backendNotice}
      onLogout={() => {
        setUser(null)
        setParticipantDetails(null)
        setBackendNotice('')
      }}
    />
  )
}

export default App
