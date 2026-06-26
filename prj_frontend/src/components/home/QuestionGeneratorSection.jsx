function QuestionGeneratorSection({
  generatedQuestions,
  selectedQuestionIndex,
  onSelectQuestion,
  onRegenerate,
}) {
  return (
    <section className="rounded-[30px] border border-sky-100 bg-white/85 p-6 shadow-[0_18px_40px_rgba(15,23,42,0.06)] backdrop-blur-lg md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 text-xs font-bold uppercase tracking-[0.14em] text-sky-700">QUESTIONS</p>
        <button
          type="button"
          onClick={onRegenerate}
          className="rounded-2xl bg-gradient-to-r from-cyan-700 to-sky-500 px-4 py-2.5 text-sm font-bold text-white shadow-[0_10px_22px_rgba(8,145,178,0.24)] transition hover:-translate-y-0.5"
        >
          Regenerate
        </button>
      </div>

      <div className="mt-5 grid gap-3">
        {generatedQuestions.map((question, index) => {
          const selected = selectedQuestionIndex === index
          return (
            <button
              key={`${index}-${question}`}
              type="button"
              onClick={() => onSelectQuestion(index)}
              className={`flex items-start gap-4 rounded-2xl border px-4 py-4 text-left transition ${
                selected
                  ? 'border-cyan-300 bg-gradient-to-r from-cyan-50 to-sky-50 shadow-[0_12px_24px_rgba(14,116,144,0.12)]'
                  : 'border-sky-100 bg-white hover:border-sky-200 hover:bg-sky-50/40'
              }`}
            >
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-800 text-sm font-bold text-white">
                {index + 1}
              </span>
              <div className="flex-1">
                <p className="m-0 text-sm font-semibold leading-7 text-slate-800">{question}</p>
                {selected && (
                  <p className="mt-2 text-xs font-bold uppercase tracking-[0.12em] text-sky-700">
                    Selected For Analysis
                  </p>
                )}
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}

export default QuestionGeneratorSection
