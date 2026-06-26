function HighlightsGrid({ highlights }) {
  return (
    <section className="grid gap-4 md:grid-cols-3">
      {highlights.map((item) => (
        <article
          key={item.label}
          className="rounded-[26px] border border-sky-100 bg-white/80 p-5 shadow-[0_14px_30px_rgba(15,23,42,0.05)] backdrop-blur-lg"
        >
          <p className="m-0 text-xs font-bold uppercase tracking-[0.15em] text-sky-700">
            {item.label}
          </p>
          <p className="mt-3 text-lg font-bold text-slate-900">{item.value}</p>
        </article>
      ))}
    </section>
  )
}

export default HighlightsGrid
