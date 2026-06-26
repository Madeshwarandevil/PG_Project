function HeroSection({ user, details, onProfileUpdate }) {
  return (
    <section className="relative overflow-hidden rounded-[34px] bg-[linear-gradient(135deg,#082f49_0%,#0f4c81_45%,#06b6d4_100%)] px-6 py-8 text-white shadow-[0_28px_60px_rgba(6,78,110,0.32)] md:px-10 md:py-12">
      <div className="pointer-events-none absolute -left-12 top-0 h-52 w-52 rounded-full bg-cyan-300/15 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-10 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

      <div className="grid gap-8 md:grid-cols-[1.35fr_0.95fr]">
        <div className="relative z-10">
          <p className="mb-3 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold tracking-[0.18em] uppercase text-cyan-50">
            Welcome Back
          </p>
          <h1 className="m-0 max-w-[15ch] text-[clamp(2rem,4vw,3.8rem)] leading-[1.02]">
            Hi {user.name}, build interview confidence with AI
          </h1>
          <p className="mt-5 max-w-[58ch] text-[15px] leading-7 text-cyan-50/90">
            Personalized mock interviews, profile-based questions, structured answer
            analysis, and clear performance feedback for your chosen career path.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              className="rounded-full bg-white px-5 py-3 text-sm font-bold text-sky-900 shadow-[0_14px_30px_rgba(8,15,36,0.24)] transition hover:-translate-y-0.5"
            >
              Start Interview Session
            </button>
            <button
              type="button"
              onClick={onProfileUpdate}
              className="rounded-full border border-white/35 bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/20"
            >
              Profile Update
            </button>
          </div>
        </div>

        <div className="relative z-10 rounded-[28px] border border-white/20 bg-white/12 p-5 backdrop-blur-xl">
          <p className="m-0 text-xs font-bold tracking-[0.18em] uppercase text-cyan-100">
            Current Focus
          </p>
          <div className="mt-4 grid gap-3">
            <InfoCard title="Work Type" value={details.interestOfWork} />
            <InfoCard title="Strongest Language" value={details.strongestLanguage} />
            <InfoCard title="Experience" value={details.experience} />
          </div>
        </div>
      </div>
    </section>
  )
}

function InfoCard({ title, value }) {
  return (
    <div className="rounded-2xl bg-white/10 px-4 py-3">
      <p className="m-0 text-xs font-semibold uppercase tracking-[0.1em] text-cyan-100/90">
        {title}
      </p>
      <p className="mt-1 text-lg font-bold">{value}</p>
    </div>
  )
}

export default HeroSection
