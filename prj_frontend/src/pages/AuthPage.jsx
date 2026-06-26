import { useState } from 'react'

function AuthPage({ mode, onSwitch, onAuthSuccess }) {
  const isSignup = mode === 'signup'
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const formData = new FormData(event.currentTarget)
    const name = formData.get('name')?.toString().trim() || ''
    const email = formData.get('email')?.toString().trim() || ''
    const password = formData.get('password')?.toString() || ''
    const confirmPassword = formData.get('confirmPassword')?.toString() || ''

    if (isSignup && password !== confirmPassword) {
      setError('Password and confirm password do not match.')
      return
    }

    try {
      setIsSubmitting(true)
      await onAuthSuccess({ name, email, password }, mode)
    } catch (submitError) {
      setError(submitError.message || 'Unable to continue right now.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="mx-auto my-5 w-[min(1120px,calc(100%-1rem))] animate-[rise_.55s_ease-out]">
      <section className="grid overflow-hidden rounded-[36px] border border-white/60 bg-white/75 shadow-[0_28px_70px_rgba(15,23,42,0.12)] backdrop-blur-2xl md:grid-cols-[1.08fr_0.92fr]">
        <div className="relative overflow-hidden bg-[linear-gradient(135deg,#082f49_0%,#0f4c81_45%,#06b6d4_100%)] px-7 py-8 text-white md:px-10 md:py-12">
          <div className="pointer-events-none absolute -left-10 top-0 h-52 w-52 rounded-full bg-cyan-300/15 blur-3xl" />
          <div className="pointer-events-none absolute right-0 top-10 h-60 w-60 rounded-full bg-white/10 blur-3xl" />
          <p className="relative z-10 mb-3 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold tracking-[0.18em] uppercase">
            AI Interview Platform
          </p>
          <h1 className="relative z-10 m-0 max-w-[14ch] text-[clamp(2.2rem,4.5vw,4rem)] leading-[1.02]">
            {isSignup ? 'Create your interview profile' : 'Login to continue your journey'}
          </h1>
          <p className="relative z-10 mt-5 max-w-[38ch] text-sm leading-7 text-cyan-50/90">
            Practice role-specific interview questions, analyze answers, improve
            confidence, and track your technical performance with a focused AI workflow.
          </p>
        </div>

        <div className="px-6 py-8 md:px-10 md:py-12">
          <p className="m-0 text-xs font-bold uppercase tracking-[0.16em] text-sky-700">
            {isSignup ? 'Sign Up' : 'Login'}
          </p>
          <h2 className="mt-3 mb-0 text-3xl text-slate-900">
            {isSignup ? 'Build your account' : 'Welcome back'}
          </h2>

          <form className="mt-8 grid gap-4" onSubmit={handleSubmit} autoComplete="off">
            <input
              type="text"
              name="fakeUsername"
              autoComplete="username"
              tabIndex={-1}
              aria-hidden="true"
              className="hidden"
            />
            <input
              type="password"
              name="fakePassword"
              autoComplete="current-password"
              tabIndex={-1}
              aria-hidden="true"
              className="hidden"
            />

            {isSignup && (
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-slate-700">Full Name</span>
                <input
                  name="name"
                  type="text"
                  required
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Enter your full name"
                  className="rounded-2xl border border-sky-100 bg-white px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
              </label>
            )}

            <label className="grid gap-2">
              <span className="text-sm font-semibold text-slate-700">Email</span>
              <input
                name="email"
                type="text"
                inputMode="email"
                required
                autoComplete="new-password"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                data-form-type="other"
                data-lpignore="true"
                placeholder="Enter your email"
                className="rounded-2xl border border-sky-100 bg-white px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
              />
            </label>

            <label className="grid gap-2">
              <span className="text-sm font-semibold text-slate-700">Password</span>
              <input
                name="password"
                type="password"
                required
                autoComplete={isSignup ? 'new-password' : 'off'}
                data-lpignore="true"
                placeholder="Enter your password"
                className="rounded-2xl border border-sky-100 bg-white px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
              />
            </label>

            {isSignup && (
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-slate-700">Confirm Password</span>
                <input
                  name="confirmPassword"
                  type="password"
                  required
                  autoComplete="new-password"
                  data-lpignore="true"
                  placeholder="Confirm your password"
                  className="rounded-2xl border border-sky-100 bg-white px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
              </label>
            )}

            {error && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 rounded-2xl bg-gradient-to-r from-cyan-700 to-sky-500 px-5 py-3 text-sm font-bold text-white shadow-[0_10px_25px_rgba(8,145,178,0.28)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? isSignup
                  ? 'Creating Account...'
                  : 'Logging In...'
                : isSignup
                  ? 'Create Account'
                  : 'Login'}
            </button>
          </form>

          <p className="mt-5 text-sm text-slate-600">
            {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type="button"
              onClick={onSwitch}
              className="bg-transparent p-0 font-bold text-sky-700 underline-offset-2 hover:underline"
            >
              {isSignup ? 'Login' : 'Sign Up'}
            </button>
          </p>
        </div>
      </section>
    </main>
  )
}

export default AuthPage
