import { useRef, useState } from 'react'
import TopNav from '../components/home/TopNav'
import HeroSection from '../components/home/HeroSection'
import HighlightsGrid from '../components/home/HighlightsGrid'
import ProfileSection from '../components/home/ProfileSection'
import QuestionGeneratorSection from '../components/home/QuestionGeneratorSection'
import AnswerAnalysisSection from '../components/home/AnswerAnalysisSection'
import FeaturesSection from '../components/home/FeaturesSection'
import { generateQuestions } from '../utils/questionGenerator'
import { analyzeCandidateAnswer } from '../utils/api'

function HomePage({ user, details, onLogout, onUpdateDetails, backendNotice }) {
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [generatedQuestions, setGeneratedQuestions] = useState(() =>
    generateQuestions(details),
  )
  const [selectedQuestionIndex, setSelectedQuestionIndex] = useState(0)
  const [answerDraft, setAnswerDraft] = useState('')
  const [analysisResult, setAnalysisResult] = useState(null)
  const [analysisError, setAnalysisError] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [recordedAudio, setRecordedAudio] = useState(null)
  const [recordingStatus, setRecordingStatus] = useState('')

  const recorderRef = useRef(null)
  const streamRef = useRef(null)
  const audioChunksRef = useRef([])

  const highlights = [
    { label: 'Experience', value: details.experience },
    { label: 'Interest', value: details.interestOfWork },
    { label: 'Language', value: details.strongestLanguage },
  ]

  const features = [
    {
      title: 'Profile Driven Questions',
      description:
        'Interview questions change based on selected role, strongest language, and experience level.',
    },
    {
      title: 'Local AI Answer Analysis',
      description:
        'Voice input uses Whisper transcription and the transcript is reviewed with Ollama-based analysis.',
    },
    {
      title: 'Editable Candidate Profile',
      description:
        'The participant can update work interest, language, qualification, and experience anytime.',
    },
  ]

  const resetQuestionFlow = () => {
    setSelectedQuestionIndex(0)
    setAnswerDraft('')
    setAnalysisResult(null)
    setAnalysisError('')
    setRecordedAudio(null)
    setRecordingStatus('')
  }

  const stopMediaStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
  }

  const blobToBase64 = (blob) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onloadend = () => resolve(reader.result)
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })

  const startVoiceRecording = async () => {
    try {
      setAnalysisError('')
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)

      audioChunksRef.current = []
      streamRef.current = stream
      recorderRef.current = mediaRecorder

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = async () => {
        try {
          const audioBlob = new Blob(audioChunksRef.current, {
            type: mediaRecorder.mimeType || 'audio/webm',
          })
          const base64Audio = await blobToBase64(audioBlob)

          setRecordedAudio({
            audioBase64: base64Audio,
            audioMimeType: mediaRecorder.mimeType || 'audio/webm',
          })
          setRecordingStatus('Voice answer is ready for Whisper transcription and Ollama analysis.')
        } catch {
          setAnalysisError('Unable to process the recorded audio.')
        } finally {
          stopMediaStream()
          setIsRecording(false)
        }
      }

      mediaRecorder.start()
      setRecordedAudio(null)
      setRecordingStatus('Recording in progress... Click stop when you finish.')
      setIsRecording(true)
    } catch {
      setAnalysisError('Microphone access was denied or not available in this browser.')
    }
  }

  const stopVoiceRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop()
    }
  }

  const analyzeAnswer = async () => {
    try {
      setIsAnalyzing(true)
      setAnalysisError('')

      const { analysis } = await analyzeCandidateAnswer({
        email: user.email,
        question: generatedQuestions[selectedQuestionIndex],
        answerText: answerDraft,
        audioBase64: recordedAudio?.audioBase64 || '',
        audioMimeType: recordedAudio?.audioMimeType || '',
        profile: details,
      })

      setAnalysisResult(analysis)
      if (analysis.transcript && !answerDraft.trim()) {
        setAnswerDraft(analysis.transcript)
      }
    } catch (error) {
      setAnalysisError(error.message || 'Unable to analyze the answer right now.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <main className="mx-auto my-5 grid w-[min(1160px,calc(100%-1rem))] gap-5 pb-8">
      <TopNav user={user} onLogout={onLogout} />
      {backendNotice && (
        <div className="rounded-[24px] border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
          Backend sync note: {backendNotice}
        </div>
      )}
      <HeroSection
        user={user}
        details={details}
        onProfileUpdate={() => setIsEditingProfile(true)}
      />
      <HighlightsGrid highlights={highlights} />

      <ProfileSection
        details={details}
        isEditingProfile={isEditingProfile}
        onStartEdit={() => setIsEditingProfile(true)}
        onCancelEdit={() => setIsEditingProfile(false)}
        onSaveProfile={async (updatedDetails) => {
          await onUpdateDetails(updatedDetails)
          setGeneratedQuestions(generateQuestions(updatedDetails))
          resetQuestionFlow()
          setIsEditingProfile(false)
        }}
      />

      <QuestionGeneratorSection
        details={details}
        generatedQuestions={generatedQuestions}
        selectedQuestionIndex={selectedQuestionIndex}
        onSelectQuestion={setSelectedQuestionIndex}
        onRegenerate={() => {
          setGeneratedQuestions(generateQuestions(details))
          resetQuestionFlow()
        }}
      />

      <AnswerAnalysisSection
        generatedQuestions={generatedQuestions}
        selectedQuestionIndex={selectedQuestionIndex}
        answerDraft={answerDraft}
        onAnswerChange={(value) => {
          setAnswerDraft(value)
          setAnalysisError('')
        }}
        onAnalyze={analyzeAnswer}
        analysisResult={analysisResult}
        isAnalyzing={isAnalyzing}
        analysisError={analysisError}
        isRecording={isRecording}
        recordingStatus={recordingStatus}
        hasRecordedAudio={Boolean(recordedAudio)}
        onStartRecording={startVoiceRecording}
        onStopRecording={stopVoiceRecording}
      />

      <FeaturesSection features={features} />
    </main>
  )
}

export default HomePage
