import {ArrowUpRight, Bookmark, Check} from 'lucide-react';
import {FreeGameDeal, formatTimeRemaining, formatUsd} from '../lib/deals';
import {GameArtwork} from './GameArtwork';

interface DealCardProps {
  deal: FreeGameDeal;
  isSaved: boolean;
  onInspect: (deal: FreeGameDeal) => void;
  onToggleSave: (dealId: string) => void;
}

export function DealCard({deal, isSaved, onInspect, onToggleSave}: DealCardProps) {
  const timeLeft = formatTimeRemaining(deal.expiresAt);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#1E232D] bg-[#12151C] transition-transform duration-150 ease-out hover:-translate-y-0.5 hover:border-[#2E3646]">
      <button
        type="button"
        onClick={() => onInspect(deal)}
        aria-label={`Inspect details for ${deal.title}`}
        className="relative aspect-[16/9] w-full overflow-hidden bg-[#171B24] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400"
      >
        <GameArtwork
          src={deal.imageUrl}
          fallbackSrc={deal.fallbackImageUrl}
          alt={`${deal.title} cover art`}
          title={deal.title}
          platform={deal.platform}
          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
        />
      </button>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-xs text-[#8C95A6] truncate">
          <span className="font-medium text-emerald-400 shrink-0">{deal.platform}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{deal.genre}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums shrink-0">{timeLeft}</span>
        </div>

        <h3 className="mt-2 line-clamp-1 font-display text-lg font-semibold text-[#F3F5F8]">
          <button
            type="button"
            onClick={() => onInspect(deal)}
            className="text-left hover:text-emerald-300 transition-colors focus-visible:outline-none focus-visible:underline"
          >
            {deal.title}
          </button>
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#9BA3B0]">
          {deal.description}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-3 border-t border-[#1C212B] pt-4">
            <div className="flex items-baseline gap-2">
              <span className="font-mono tabular-nums text-base font-semibold text-emerald-400">
                $0.00
              </span>
              <span className="font-mono tabular-nums text-xs text-[#6E7787] line-through">
                {formatUsd(deal.originalPrice)}
              </span>
              <span className="text-xs text-[#8C95A6]">100% off</span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onToggleSave(deal.id)}
                aria-label={isSaved ? `Remove ${deal.title} from saved` : `Save ${deal.title}`}
                aria-pressed={isSaved}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  isSaved
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                    : 'border-[#252B39] bg-[#161A23] text-[#9BA3B0] hover:border-[#374054] hover:text-[#F3F5F8]'
                }`}
              >
                {isSaved ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <a
                href={deal.claimUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Claim ${deal.title} free on ${deal.platform}`}
                className="inline-flex h-9 items-center gap-1 rounded-lg bg-emerald-500 px-3.5 text-xs font-semibold text-[#06120D] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                <span>Claim</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
