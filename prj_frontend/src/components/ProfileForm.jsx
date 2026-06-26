import { useState } from 'react'

const workOptions = [
  'Frontend Developer',
  'Full Stack Developer',
  'Software Engineer',
  'Data Analyst',
  'JavaScript Developer',
]

const languageOptions = [
  'Python',
  'JavaScript',
  'TypeScript',
  'Java',
  'Go',
  'Rust',
]

const qualificationOptions = [
  'B.Sc.(CS)',
  'M.Sc.(CS)',
  'BCA',
  'MCA',
  'B.Tech CSE',
  'M.Tech CSE',
  'B.E CSE',
  'M.E CSE',
]

const experienceOptions = ['Fresher', '0-1 years', '1-3 years', '3-5 years', '5+ years']

function ProfileForm({ initialDetails, onSubmit, submitLabel, onCancel }) {
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')

    const formData = new FormData(event.currentTarget)
    const details = {
      interestOfWork: formData.get('interestOfWork')?.toString() || '',
      qualification: formData.get('qualification')?.toString().trim() || '',
      strongestLanguage: formData.get('strongestLanguage')?.toString() || '',
      experience: formData.get('experience')?.toString() || '',
    }

    if (
      !details.interestOfWork ||
      !details.qualification ||
      !details.strongestLanguage ||
      !details.experience
    ) {
      setFormError('Please fill all the fields.')
      return
    }

    try {
      setIsSubmitting(true)
      await onSubmit(details)
    } catch (error) {
      setFormError(error.message || 'Unable to save the profile right now.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="mt-8 grid gap-4 md:grid-cols-2" onSubmit={handleSubmit} autoComplete="off">
      <label className="grid gap-2">
        <span className="text-sm font-semibold text-slate-700">Interest of Work</span>
        <select
          name="interestOfWork"
          defaultValue={initialDetails?.interestOfWork ?? ''}
          className="rounded-2xl border border-sky-100 bg-white px-4 py-3 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
        >
          <option value="" disabled>
            Select your work type
          </option>
          {workOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-2">
        <span className="text-sm font-semibold text-slate-700">Qualification</span>
        <select
          name="qualification"
          defaultValue={initialDetails?.qualification ?? ''}
          className="rounded-2xl border border-sky-100 bg-white px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
        >
          <option value="" disabled>
            Select your qualification
          </option>
          {qualificationOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-2">
        <span className="text-sm font-semibold text-slate-700">Strongest Language</span>
        <select
          name="strongestLanguage"
          defaultValue={initialDetails?.strongestLanguage ?? ''}
          className="rounded-2xl border border-sky-100 bg-white px-4 py-3 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
        >
          <option value="" disabled>
            Select your strongest language
          </option>
          {languageOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-2">
        <span className="text-sm font-semibold text-slate-700">Experience</span>
        <select
          name="experience"
          defaultValue={initialDetails?.experience ?? ''}
          className="rounded-2xl border border-sky-100 bg-white px-4 py-3 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
        >
          <option value="" disabled>
            Select experience level
          </option>
          {experienceOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>

      {formError && (
        <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 md:col-span-2">
          {formError}
        </p>
      )}

      <div className="flex flex-wrap gap-3 md:col-span-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-2xl bg-gradient-to-r from-cyan-700 to-sky-500 px-5 py-3 text-sm font-bold text-white shadow-[0_10px_25px_rgba(8,145,178,0.28)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-2xl border border-sky-200 bg-white px-5 py-3 text-sm font-semibold text-sky-800 transition hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

export default ProfileForm
