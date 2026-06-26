import { useState } from 'react'
import ProfileForm from '../components/ProfileForm'

function ParticipantDetailsPage({ user, onSubmitDetails, backendNotice }) {
  const [submitError, setSubmitError] = useState('')

  const handleSubmitDetails = async (details) => {
    setSubmitError('')

    try {
      await onSubmitDetails(details)
    } catch (error) {
      setSubmitError(error.message || 'Unable to save your profile right now.')
    }
  }

  return (
    <main className="mx-auto my-5 w-[min(1020px,calc(100%-1rem))] animate-[rise_.55s_ease-out]">
      <section className="rounded-[34px] border border-white/60 bg-white/80 p-7 shadow-[0_24px_60px_rgba(15,23,42,0.1)] backdrop-blur-xl md:p-10">
        <p className="m-0 text-xs font-bold uppercase tracking-[0.16em] text-sky-700">
          Stage 2
        </p>
        <h1 className="mt-3 mb-0 text-[clamp(2rem,3.6vw,3rem)] text-slate-900">
          Let us gather your professional profile
        </h1>
        <p className="mt-4 max-w-[68ch] text-sm leading-7 text-slate-600">
          Hi {user.name}, enter your work interest, qualification, strongest language,
          and experience level. We use this to generate better interview questions and
          more relevant answer analysis.
        </p>

        {backendNotice && (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
            Backend sync note: {backendNotice}
          </div>
        )}

        {submitError && (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            {submitError}
          </div>
        )}

        <ProfileForm
          initialDetails={null}
          onSubmit={handleSubmitDetails}
          submitLabel="Continue to Dashboard"
        />
      </section>
    </main>
  )
}

export default ParticipantDetailsPage
