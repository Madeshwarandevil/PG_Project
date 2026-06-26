function FeaturesSection({ features }) {
  return (
    <section className="grid gap-4 md:grid-cols-3">
      {features.map((feature) => (
        <article
          key={feature.title}
          className="rounded-[28px] border border-sky-100 bg-white/85 p-5 shadow-[0_18px_35px_rgba(15,23,42,0.05)] backdrop-blur-lg transition hover:-translate-y-1"
        >
          <p className="m-0 text-xs font-bold uppercase tracking-[0.14em] text-sky-700">
            Core Feature
          </p>
          <h3 className="mt-3 mb-0 text-xl text-slate-900">{feature.title}</h3>
          <p className="mt-3 text-sm leading-7 text-slate-600">{feature.description}</p>
        </article>
      ))}
    </section>
  )
}

export default FeaturesSection
