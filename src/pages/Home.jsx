import { Link } from 'react-router-dom'
import SearchBar from '../components/SearchBar.jsx'
import VillageImport from '../components/VillageImport.jsx'
import ClashMessage from '../components/ClashMessage.jsx'
import TagAgeEstimator from '../components/TagAgeEstimator.jsx'
import Favorites from '../components/Favorites.jsx'

const HOME_TROOP_EMOTES = ['126000000', '126000004', '126000009']
const CLASH_ASSET_BASE = 'https://assets.clashk.ing'

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-1 sm:px-6 pt-12 sm:pt-20 pb-16 text-center">
      <div className="inline-flex items-center gap-2 rounded-full border border-slate-700/50 bg-[#182030] px-3 py-1.5 mb-5 shadow-md">
        <span className="h-1.5 w-1.5 rounded-full bg-[#ffc800] shadow-[0_0_12px_rgba(255,200,0,0.65)]" />
        <p className="font-clash text-[#ffc800] text-xs sm:text-sm uppercase tracking-[0.18em]">
          No account needed
        </p>
      </div>

      <h1 className="font-clash text-4xl sm:text-7xl font-normal text-white uppercase tracking-wider leading-[1.03] mb-6">
        Clash data,
        <br />
        without the clutter
      </h1>

      <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto mb-9 leading-relaxed font-medium">
        Search any clan or player and get the stats that matter — roster activity, wars,
        trophies, troops, achievements, and more.
      </p>

      <div aria-hidden="true" className="mx-auto mb-3 flex h-20 items-end justify-center gap-5 sm:h-24 sm:gap-8">
        {HOME_TROOP_EMOTES.map((emote, index) => (
          <picture key={emote}>
            <source
              media="(prefers-reduced-motion: reduce)"
              srcSet={`${CLASH_ASSET_BASE}/emotes/${emote}/static.webp`}
            />
            <img
              src={`${CLASH_ASSET_BASE}/emotes/${emote}/animated.webp`}
              alt=""
              width="80"
              height="80"
              loading="eager"
              decoding="async"
              className={`h-16 w-16 object-contain sm:h-20 sm:w-20 ${index === 1 ? 'mb-2' : ''}`}
            />
          </picture>
        ))}
      </div>

      <div className="max-w-2xl mx-auto rounded-[1.4rem] border border-slate-700/50 bg-[#182030] p-3 sm:p-4 shadow-xl">
        <SearchBar size="hero" />
      </div>
      <Favorites />
      <Link to="/compare" className="mt-4 inline-flex rounded-lg border border-slate-700 px-4 py-2 text-xs font-bold uppercase tracking-wide text-slate-300 transition-colors hover:border-[#ffc800]/50 hover:text-[#ffc800]">
        Compare player profiles
      </Link>

      <div className="mt-6">
        <TagAgeEstimator />
      </div>

      <div className="mt-6">
        <ClashMessage
          hero={{ name: 'Barbarian King', assetName: 'barbarian_king' }}
          message="Need a village check, Chief? Search a tag and let’s see what’s going on."
        />
      </div>

      <div className="mt-10">
        <VillageImport />
      </div>

      <div className="mt-16 grid grid-cols-1 items-stretch gap-4 text-left sm:grid-cols-2">
        <div className="group flex h-full min-h-[15rem] flex-col rounded-2xl border border-slate-700/50 bg-[#182030] p-5 shadow-md transition-all duration-200 hover:-translate-y-1 hover:border-slate-500/80 sm:min-h-[16rem] sm:p-6">
          <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-[#0f141e] border border-slate-700/50 text-[#ffc800] font-clash text-lg">
            C
          </div>
          <p className="mb-2 font-clash text-xl uppercase tracking-wider text-white sm:text-2xl">
            Clan intelligence
          </p>
          <p className="flex-1 text-sm font-medium leading-relaxed text-slate-400 md:text-base">
            Review members, donations, points, war league, clan capital, requirements, and win streaks in one view.
          </p>
        </div>

        <div className="group flex h-full min-h-[15rem] flex-col rounded-2xl border border-slate-700/50 bg-[#182030] p-5 shadow-md transition-all duration-200 hover:-translate-y-1 hover:border-slate-500/80 sm:min-h-[16rem] sm:p-6">
          <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-[#0f141e] border border-slate-700/50 text-[#ffc800] font-clash text-lg">
            P
          </div>
          <p className="mb-2 font-clash text-xl uppercase tracking-wider text-white sm:text-2xl">
            Player profile
          </p>
          <p className="flex-1 text-sm font-medium leading-relaxed text-slate-400 md:text-base">
            Check town hall, trophies, heroes, troop levels, war stars, achievements, and upgrade progress at a glance.
          </p>
        </div>
      </div>

      <section
        aria-labelledby="clash-guide-title"
        className="mt-8 rounded-2xl border border-slate-700/50 bg-[#182030] p-5 text-left shadow-md sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-6"
      >
        <div>
          <h2
            id="clash-guide-title"
            className="font-clash text-xl uppercase tracking-wide text-white"
          >
            Learn more about Clash
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
            Explore quick guides to village progression, armies, heroes, clans, wars, and Clan Capital.
            Read right here without using a Clash API lookup.
          </p>
        </div>
        <div className="mt-4 flex shrink-0 flex-wrap gap-2 sm:mt-0">
          <Link
            to="/guide"
            className="inline-flex items-center justify-center rounded-lg bg-[#ffc800] px-4 py-2.5 text-xs font-black uppercase tracking-wide text-slate-950 transition-colors hover:bg-yellow-300 focus-ring"
          >
            Open Clash Guide
          </Link>
          <a
            href="https://assets.clashk.ing/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-lg border border-slate-700 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-slate-300 transition-colors hover:border-[#ffc800]/50 hover:text-[#ffc800] focus-ring"
          >
            ClashKing <span aria-hidden="true" className="ml-1">↗</span>
          </a>
        </div>
      </section>
    </div>
  )
}
