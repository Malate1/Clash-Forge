import { useState } from 'react'
import { estimateTagAge } from '../utils/tagAge.js'

export function TagAgeSummary({ estimate, subject, compact = false }) {
  if (!estimate) return null

  return (
    <div
      role="note"
      aria-label={`Estimated ${subject} age from a ${estimate.tagLength}-character tag`}
      className={`rounded-xl border border-slate-700/50 bg-[#0f141e] text-left ${
        compact ? 'px-2.5 py-2' : 'p-3 sm:p-4'
      }`}
    >
      <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
        Estimated {subject} age
      </p>
      <p className="mt-1 text-sm font-bold text-white">{estimate.era}</p>
      <p className="mt-0.5 text-xs text-slate-300">
        {estimate.ageLabel} · {estimate.tagLength} characters · {estimate.confidence} confidence
      </p>
    </div>
  )
}

export default function TagAgeEstimator() {
  const [subject, setSubject] = useState('player')
  const [tag, setTag] = useState('')
  const [estimate, setEstimate] = useState(null)
  const [error, setError] = useState('')

  function submit(event) {
    event.preventDefault()
    const result = estimateTagAge(tag)

    if (!result) {
      setEstimate(null)
      setError('Enter a tag with at least 3 letters or numbers.')
      return
    }

    setEstimate(result)
    setError('')
  }

  function updateSubject(nextSubject) {
    setSubject(nextSubject)
    setEstimate(null)
    setError('')
  }

  return (
    <section
      aria-labelledby="tag-age-title"
      className="mx-auto max-w-2xl rounded-2xl border border-slate-700/50 bg-[#182030] p-4 text-left shadow-md sm:p-5"
    >
      <div>
        <h2 id="tag-age-title" className="font-clash text-xl uppercase tracking-wide text-white">
          Tag age checker
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Get a rough creation-era estimate for a player or clan tag.
        </p>
      </div>

      <form onSubmit={submit} className="mt-4">
        <div role="group" aria-label="Tag type" className="mb-3 inline-flex rounded-lg border border-slate-700/60 bg-[#0f141e] p-1">
          {['player', 'clan'].map((type) => (
            <button
              key={type}
              type="button"
              aria-pressed={subject === type}
              onClick={() => updateSubject(type)}
              className={`rounded-md px-3 py-1.5 text-xs font-bold capitalize transition-colors ${
                subject === type
                  ? 'bg-[#ffc800] text-slate-950'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        <label htmlFor="tag-age-input" className="sr-only">
          Tag to estimate for {subject}
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="tag-age-input"
            value={tag}
            onChange={(event) => {
              setTag(event.target.value)
              setEstimate(null)
              setError('')
            }}
            placeholder={subject === 'player' ? 'Player tag, e.g. #2PP' : 'Clan tag, e.g. #RGUUY'}
            autoComplete="off"
            className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-[#0f141e] px-3 py-2.5 font-mono text-sm text-slate-100 outline-none focus:border-[#ffc800]"
          />
          <button
            type="submit"
            className="rounded-lg bg-[#ffc800] px-5 py-2.5 text-xs font-black uppercase tracking-wide text-slate-950 transition-colors hover:bg-yellow-300 focus-ring"
          >
            Estimate age
          </button>
        </div>
      </form>

      <div aria-live="polite" className="mt-3">
        {error && <p role="alert" className="text-sm font-medium text-rose-400">{error}</p>}
        {estimate && <TagAgeSummary estimate={estimate} subject={subject} />}
      </div>

      <p className="mt-3 text-xs leading-relaxed text-slate-400">
        This is a community heuristic, not an official creation date. Tag-era ranges overlap,
        and tags may be reused; 5–6 character tags are especially uncertain. It makes no API
        request.
      </p>
      <p className="mt-2 text-xs leading-relaxed text-slate-500">
        Clashma describes its own estimates as a separate model calibrated on accounts it
        tracks, rather than a published tag-length formula.{' '}
        <a
          href={subject === 'player' ? 'https://clashma.com/tracker/age' : 'https://clashma.com/tracker/clan-age'}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#ffc800] underline underline-offset-2 hover:text-yellow-300"
        >
          Read Clashma&apos;s notes
        </a>
        .
      </p>
    </section>
  )
}
