import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ClashCatalog from '../components/ClashCatalog.jsx'
import { CLASH_GUIDES, GUIDE_CATEGORIES } from '../data/clashGuide.js'

export default function ClashGuidePage() {
  const [section, setSection] = useState('catalog')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const normalizedQuery = query.trim().toLowerCase()

  const guides = useMemo(
    () => CLASH_GUIDES.filter((guide) => {
      const matchesCategory = category === 'All' || guide.category === category
      const searchableText = [
        guide.title,
        guide.category,
        guide.summary,
        guide.keywords,
        ...guide.sections.flatMap(({ heading, body }) => [heading, body])
      ].join(' ').toLowerCase()

      return matchesCategory && (!normalizedQuery || searchableText.includes(normalizedQuery))
    }),
    [category, normalizedQuery]
  )

  return (
    <div className="mx-auto max-w-5xl space-y-6 sm:space-y-8">
      <header className="rounded-2xl border border-slate-700/50 bg-[#182030] p-5 shadow-md sm:p-8">
        <p className="font-clash text-xs uppercase tracking-[0.16em] text-[#ffc800]">
          Clash Forge field guide
        </p>
        <h1 className="mt-2 font-clash text-3xl uppercase tracking-wide text-white sm:text-5xl">
          Clash Encyclopedia
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
          Explore Clash of Clans item stats, progression tables, and original guides. Game data
          comes from ClashKing&apos;s public static reference and does not use player lookups or Fixie.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <a
            href="https://support.supercell.com/clash-of-clans/en/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center rounded-lg border border-slate-700 px-3 py-2 text-xs font-bold text-slate-300 transition-colors hover:border-slate-500 hover:text-white focus-ring"
          >
            Official Supercell Support <span aria-hidden="true" className="ml-1">↗</span>
          </a>
          <a
            href="https://assets.clashk.ing/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center rounded-lg border border-slate-700 px-3 py-2 text-xs font-bold text-slate-300 transition-colors hover:border-slate-500 hover:text-white focus-ring"
          >
            ClashKing Wiki <span aria-hidden="true" className="ml-1">↗</span>
          </a>
        </div>
      </header>

      <div role="group" aria-label="Clash reference section" className="flex flex-wrap gap-2">
        {[
          { key: 'catalog', label: 'Game data' },
          { key: 'guides', label: 'Guides' }
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            aria-pressed={section === item.key}
            onClick={() => setSection(item.key)}
            className={`min-h-10 rounded-full border px-4 py-2 text-xs font-bold transition-colors focus-ring ${
              section === item.key
                ? 'border-[#ffc800] bg-[#ffc800] text-slate-950'
                : 'border-slate-700/60 bg-[#182030] text-slate-300 hover:border-slate-500'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {section === 'catalog' ? (
        <ClashCatalog />
      ) : (
        <>
          <section aria-label="Search and filter guides" className="space-y-3">
            <label htmlFor="guide-search" className="sr-only">Search Clash guides</label>
            <input
              id="guide-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search guides, topics, or keywords..."
              className="w-full rounded-xl border border-slate-700/60 bg-[#182030] px-4 py-3 text-sm text-white shadow-sm outline-none transition-colors placeholder:text-slate-500 focus:border-[#ffc800]"
            />
            <div role="group" aria-label="Filter guides by topic" className="flex flex-wrap gap-2">
              {GUIDE_CATEGORIES.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                  className={`min-h-10 rounded-full border px-3 py-2 text-xs font-bold transition-colors focus-ring ${
                    category === item
                      ? 'border-[#ffc800] bg-[#ffc800] text-slate-950'
                      : 'border-slate-700/60 bg-[#182030] text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </section>

          <p className="text-xs font-medium text-slate-400" aria-live="polite">
            {guides.length} {guides.length === 1 ? 'guide' : 'guides'}
            {normalizedQuery ? ` matching “${query.trim()}”` : ''}
          </p>

          {guides.length > 0 ? (
            <div className="grid gap-4 lg:grid-cols-2">
              {guides.map((guide) => (
                <article
                  key={guide.id}
                  className="rounded-2xl border border-slate-700/50 bg-[#182030] p-5 shadow-md sm:p-6"
                >
                  <p className="font-clash text-[10px] uppercase tracking-[0.14em] text-[#ffc800]">
                    {guide.category}
                  </p>
                  <h2 className="mt-1 font-clash text-xl uppercase tracking-wide text-white sm:text-2xl">
                    {guide.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{guide.summary}</p>
                  <div className="mt-5 space-y-4">
                    {guide.sections.map((section) => (
                      <section key={section.heading}>
                        <h3 className="text-sm font-bold text-white">{section.heading}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-slate-400">{section.body}</p>
                      </section>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-700/50 bg-[#182030] px-5 py-10 text-center">
              <h2 className="font-clash text-xl uppercase tracking-wide text-white">No guides found</h2>
              <p className="mt-2 text-sm text-slate-400">Try another search or choose a different topic.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setCategory('All')
                }}
                className="mt-4 rounded-lg border border-slate-700 px-4 py-2 text-xs font-bold text-slate-300 transition-colors hover:text-white focus-ring"
              >
                Clear filters
              </button>
            </div>
          )}
        </>
      )}

      <footer className="rounded-xl border border-slate-700/50 px-4 py-4 text-xs leading-relaxed text-slate-400">
        Game data and balance can change. Verify current costs and requirements in-game; the
        original guides are general guidance.{' '}
        <Link to="/" className="font-bold text-[#ffc800] underline underline-offset-2 hover:text-yellow-300">
          Back to Clash Forge
        </Link>
      </footer>
    </div>
  )
}
