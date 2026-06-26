function AnswerAnalysisSection({
  generatedQuestions,
  selectedQuestionIndex,
  answerDraft,
  onAnswerChange,
  onAnalyze,
  analysisResult,
  isAnalyzing,
  analysisError,
  isRecording,
  recordingStatus,
  hasRecordedAudio,
  onStartRecording,
  onStopRecording,
}) {
  const canAnalyze = Boolean(answerDraft.trim() || hasRecordedAudio) && !isAnalyzing && !isRecording
  const feedbackComparison = analysisResult?.feedbackComparison

  return (
    <section className="rounded-[30px] border border-sky-100 bg-white/85 p-6 shadow-[0_18px_40px_rgba(15,23,42,0.06)] backdrop-blur-lg md:p-8">
      <p className="m-0 text-xs font-bold uppercase tracking-[0.14em] text-sky-700">
        Answer Analysis
      </p>

      <div className="mt-5 rounded-2xl border border-sky-100 bg-[linear-gradient(180deg,#f9fdff_0%,#eef9ff_100%)] px-4 py-4">
        <p className="m-0 text-xs font-bold uppercase tracking-[0.14em] text-sky-700">
          Selected Question
        </p>
        <p className="mt-2 text-sm font-semibold leading-7 text-slate-800">
          Q{selectedQuestionIndex + 1}: {generatedQuestions[selectedQuestionIndex]}
        </p>
      </div>

      <label className="mt-5 grid gap-2">
        <span className="text-sm font-semibold text-slate-700">Your Answer</span>
        <textarea
          value={answerDraft}
          onChange={(event) => onAnswerChange(event.target.value)}
          rows={6}
          placeholder="Type your interview answer here or use voice recording below..."
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          data-gramm="false"
          data-gramm_editor="false"
          data-enable-grammarly="false"
          className="rounded-2xl border border-sky-100 bg-white px-4 py-3 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
        />
      </label>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          aria-label={isRecording ? 'Stop Voice Recording' : 'Record Voice Answer'}
          title={isRecording ? 'Stop Voice Recording' : 'Record Voice Answer'}
          onClick={isRecording ? onStopRecording : onStartRecording}
          className={`rounded-2xl px-5 py-3 text-white shadow-[0_10px_22px_rgba(8,145,178,0.24)] transition hover:-translate-y-0.5 ${
            isRecording
              ? 'bg-gradient-to-r from-rose-600 to-rose-500'
              : 'bg-gradient-to-r from-slate-800 to-sky-700'
          }`}
        >
          {isRecording ? <StopIcon /> : <RadioWaveIcon />}
        </button>

        <button
          type="button"
          disabled={!canAnalyze}
          onClick={onAnalyze}
          className="rounded-2xl bg-gradient-to-r from-cyan-700 to-sky-500 px-5 py-3 text-sm font-bold text-white shadow-[0_10px_22px_rgba(8,145,178,0.24)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isAnalyzing ? 'Analyzing...' : 'Analyze Answer'}
        </button>
      </div>

      {recordingStatus && (
        <div className="mt-4 rounded-2xl border border-sky-100 bg-sky-50 px-4 py-3 text-sm font-semibold text-sky-800">
          {recordingStatus}
        </div>
      )}

      {hasRecordedAudio && !analysisResult && (
        <div className="mt-4 rounded-2xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm font-semibold text-cyan-800">
          Voice answer captured. Click `Analyze Answer` to convert your voice into text and show it on screen.
        </div>
      )}

      {analysisError && (
        <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {analysisError}
        </div>
      )}

      {analysisResult && (
        <div className="mt-6 grid gap-4">
          {analysisResult.transcript && (
            <article className="rounded-[26px] border border-cyan-200 bg-[linear-gradient(135deg,#ecfeff_0%,#f0f9ff_100%)] p-5 shadow-[0_14px_28px_rgba(14,116,144,0.08)]">
              <p className="m-0 text-xs font-bold uppercase tracking-[0.14em] text-cyan-800">
                Converted Voice Text
              </p>
              <p className="mt-3 rounded-2xl border border-cyan-100 bg-white px-4 py-4 text-sm leading-7 text-slate-700">
                {analysisResult.transcript}
              </p>
            </article>
          )}

          <div className="grid gap-4 md:grid-cols-3">
            <MetricCard label="Word Count" value={analysisResult.wordCount} />
            <MetricCard label="Input Mode" value={analysisResult.inputMode} />
            <MetricCard label="Content Quality" value={`${analysisResult.contentQuality}%`} />
          </div>

          <div className="rounded-[26px] border border-cyan-200 bg-[linear-gradient(135deg,#e6fbff_0%,#f2fcff_100%)] p-5">
            <p className="m-0 text-xs font-bold uppercase tracking-[0.14em] text-cyan-800">
              Session Snapshot
            </p>
            <div className="mt-4 grid gap-4">
              <ProgressRow label="Confidence" value={analysisResult.confidence} />
              <ProgressRow label="Clarity" value={analysisResult.clarity} />
              <ProgressRow label="Technical Depth" value={analysisResult.technicalDepth} />
            </div>
          </div>

          {feedbackComparison && (
            <article className="rounded-[26px] border border-sky-200 bg-[linear-gradient(135deg,#f8fbff_0%,#eef7ff_100%)] p-5 shadow-[0_14px_28px_rgba(14,116,144,0.05)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="m-0 text-xs font-bold uppercase tracking-[0.14em] text-sky-700">
                    Feedback Tracking
                  </p>
                  <p className="mt-2 text-sm font-semibold text-slate-800">
                    {feedbackComparison.hasHistory
                      ? `Current feedback vs last ${feedbackComparison.previousCount} saved feedback records`
                      : 'Current feedback baseline'}
                  </p>
                </div>
                <TrendBadge trend={feedbackComparison.overallTrend} />
              </div>

              <p className="mt-4 text-sm leading-7 text-slate-700">
                {feedbackComparison.summary}
              </p>

              {feedbackComparison.hasHistory ? (
                <>
                  <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <ComparisonCard
                      label="Confidence"
                      current={analysisResult.confidence}
                      average={feedbackComparison.averages.confidence}
                      delta={feedbackComparison.deltas.confidence}
                    />
                    <ComparisonCard
                      label="Clarity"
                      current={analysisResult.clarity}
                      average={feedbackComparison.averages.clarity}
                      delta={feedbackComparison.deltas.clarity}
                    />
                    <ComparisonCard
                      label="Technical Depth"
                      current={analysisResult.technicalDepth}
                      average={feedbackComparison.averages.technicalDepth}
                      delta={feedbackComparison.deltas.technicalDepth}
                    />
                    <ComparisonCard
                      label="Content Quality"
                      current={analysisResult.contentQuality}
                      average={feedbackComparison.averages.contentQuality}
                      delta={feedbackComparison.deltas.contentQuality}
                    />
                  </div>

                  <div className="mt-4 grid gap-3 md:grid-cols-3">
                    <TagGroup title="Improved Areas" items={feedbackComparison.improvedAreas} tone="emerald" emptyLabel="No major increase" />
                    <TagGroup title="Needs Attention" items={feedbackComparison.droppedAreas} tone="rose" emptyLabel="No major drop" />
                    <TagGroup title="Stable Areas" items={feedbackComparison.stableAreas} tone="sky" emptyLabel="No stable area yet" />
                  </div>
                </>
              ) : (
                <div className="mt-4 rounded-2xl border border-sky-100 bg-white px-4 py-4 text-sm font-semibold text-slate-700">
                  Analyze a few more answers and we will compare each new result with your last 5 saved feedback records.
                </div>
              )}
            </article>
          )}
        </div>
      )}
    </section>
  )
}

function RadioWaveIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 5v14" />
      <path d="M8.5 8.5v7" />
      <path d="M15.5 8.5v7" />
      <path d="M5.5 11v2" />
      <path d="M18.5 11v2" />
      <path d="M3 9c2-2.5 4.5-4 9-4s7 1.5 9 4" />
      <path d="M3 15c2 2.5 4.5 4 9 4s7-1.5 9-4" />
    </svg>
  )
}

function StopIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="currentColor"
    >
      <rect x="6" y="6" width="12" height="12" rx="2" />
    </svg>
  )
}

function MetricCard({ label, value }) {
  return (
    <article className="rounded-2xl border border-sky-100 bg-[linear-gradient(180deg,#f9fdff_0%,#eef9ff_100%)] px-4 py-4">
      <p className="m-0 text-xs font-bold uppercase tracking-[0.14em] text-sky-700">{label}</p>
      <p className="mt-2 text-lg font-bold text-slate-900">{value}</p>
    </article>
  )
}

function ProgressRow({ label, value }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm font-semibold text-slate-800">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-sky-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-cyan-700 to-sky-500"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  )
}

function ComparisonCard({ label, current, average, delta }) {
  const tone = delta >= 4 ? 'emerald' : delta <= -4 ? 'rose' : 'sky'
  const deltaPrefix = delta > 0 ? '+' : ''

  return (
    <article className="rounded-2xl border border-sky-100 bg-white px-4 py-4">
      <p className="m-0 text-xs font-bold uppercase tracking-[0.14em] text-sky-700">{label}</p>
      <div className="mt-3 flex items-end justify-between gap-3">
        <div>
          <p className="m-0 text-lg font-bold text-slate-900">{current}%</p>
          <p className="mt-1 text-xs font-semibold text-slate-500">Last 5 avg: {average}%</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${badgeToneClass(tone)}`}>
          {deltaPrefix}{delta}%
        </span>
      </div>
    </article>
  )
}

function TrendBadge({ trend }) {
  const tone = trend === 'Improving' ? 'emerald' : trend === 'Needs Improvement' ? 'rose' : 'sky'
  return <span className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] ${badgeToneClass(tone)}`}>{trend}</span>
}

function TagGroup({ title, items, tone, emptyLabel }) {
  return (
    <div className="rounded-2xl border border-sky-100 bg-white px-4 py-4">
      <p className="m-0 text-xs font-bold uppercase tracking-[0.14em] text-sky-700">{title}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {items.length ? items.map((item) => (
          <span key={item} className={`rounded-full px-3 py-1 text-xs font-bold ${badgeToneClass(tone)}`}>
            {item}
          </span>
        )) : (
          <span className="text-sm font-semibold text-slate-500">{emptyLabel}</span>
        )}
      </div>
    </div>
  )
}

function badgeToneClass(tone) {
  if (tone === 'emerald') return 'bg-emerald-100 text-emerald-700'
  if (tone === 'rose') return 'bg-rose-100 text-rose-700'
  return 'bg-sky-100 text-sky-700'
}

export default AnswerAnalysisSection
