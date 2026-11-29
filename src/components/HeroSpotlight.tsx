import {ArrowUpRight, Bookmark, Check} from 'lucide-react';
import {
  DealStats,
  FreeGameDeal,
  formatTimeRemaining,
  formatUsd,
} from '../lib/deals';
import {GameArtwork} from './GameArtwork';

interface HeroSpotlightProps {
  deal: FreeGameDeal | null;
  stats: DealStats;
  isSaved: boolean;
  onInspect: (deal: FreeGameDeal) => void;
  onToggleSave: (dealId: string) => void;
}

export function HeroSpotlight({
  deal,
  stats,
  isSaved,
  onInspect,
  onToggleSave,
}: HeroSpotlightProps) {
  return (
    <section id="top" className="border-b border-[#1B202B] bg-[#0B0D11]">
      <div className="mx-auto max-w-[1280px] px-4 pt-8 pb-10 sm:px-6 lg:px-8 lg:pt-12 lg:pb-12">
        {deal ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
            <div className="flex flex-col justify-between lg:col-span-6 lg:pr-4">
              <div>
                <p className="text-xs font-medium tracking-wide text-[#9BA3B0]">
                  <span>Featured 100% Drop</span>
                  <span className="mx-2 text-[#475063]" aria-hidden="true">·</span>
                  <span className="text-emerald-400">{deal.platform}</span>
                  <span className="mx-2 text-[#475063]" aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{formatTimeRemaining(deal.expiresAt)}</span>
                </p>

                <h1 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.15rem)] font-bold leading-[1.08] tracking-tight text-[#F3F5F8] [text-wrap:balance]">
                  {deal.title}
                </h1>

                <p className="mt-4 max-w-xl text-base leading-relaxed text-[#A7B0BE]">
                  {deal.description}
                </p>
              </div>

              <div className="mt-8">
                <div className="flex flex-wrap items-baseline gap-4">
                  <span className="font-mono tabular-nums text-3xl font-semibold text-emerald-400">
                    $0.00
                  </span>
                  <span className="font-mono tabular-nums text-base text-[#6E7787] line-through">
                    {formatUsd(deal.originalPrice)}
                  </span>
                  <span className="text-sm font-medium text-[#D0D6E0]">
                    100% discount · {deal.drm}
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <a
                    href={deal.claimUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-[#06120D] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                  >
                    <span>Claim on {deal.platform}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => onInspect(deal)}
                    className="inline-flex items-center rounded-lg border border-[#272D3C] bg-[#131720] px-4 py-2.5 text-sm font-medium text-[#F3F5F8] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#3A4358] hover:bg-[#191F2B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  >
                    Deal Details
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleSave(deal.id)}
                    aria-label={isSaved ? `Remove ${deal.title} from saved` : `Save ${deal.title}`}
                    aria-pressed={isSaved}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#272D3C] bg-transparent px-4 py-2.5 text-sm font-medium text-[#CBD2DD] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#3A4358] hover:text-[#F3F5F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  >
                    {isSaved ? (
                      <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Bookmark className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{isSaved ? 'Saved' : 'Save'}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-[#1E2430] bg-[#12161F] lg:h-full lg:min-h-[320px]">
                <GameArtwork
                  src={deal.imageUrl}
                  fallbackSrc={deal.fallbackImageUrl}
                  alt={`${deal.title} promotional artwork`}
                  title={deal.title}
                  platform={deal.platform}
                  className="h-full w-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D11]/60 via-transparent to-transparent"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        ) : null}

        <div className="mt-10 grid grid-cols-2 gap-4 border-t border-[#1B202B] pt-8 md:grid-cols-4 md:gap-8">
          <div>
            <p className="text-xs font-medium text-[#8C95A6]">Active 100% Free</p>
            <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-[#F3F5F8]">
              {stats.totalActive}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#8C95A6]">Combined Retail Value</p>
            <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-emerald-400">
              {formatUsd(stats.totalRetailValue)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#8C95A6]">Ending Under 48h</p>
            <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-[#F3F5F8]">
              {stats.expiringSoonCount}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#8C95A6]">PC Platforms</p>
            <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-[#F3F5F8]">
              {stats.platformCount}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
