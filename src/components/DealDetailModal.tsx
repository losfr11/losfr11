import {useEffect} from 'react';
import {ArrowUpRight, Bookmark, Check, X} from 'lucide-react';
import {FreeGameDeal, formatTimeRemaining, formatUsd} from '../lib/deals';
import {GameArtwork} from './GameArtwork';

interface DealDetailModalProps {
  deal: FreeGameDeal | null;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (dealId: string) => void;
}

export function DealDetailModal({
  deal,
  isSaved,
  onClose,
  onToggleSave,
}: DealDetailModalProps) {
  useEffect(() => {
    if (!deal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deal, onClose]);

  if (!deal) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="deal-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#242B38] bg-[#12151C] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close deal details"
          className="absolute top-3 right-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#2A3242] bg-[#0B0D11]/90 text-[#CBD2DD] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="aspect-[16/9] w-full overflow-hidden bg-[#171B24]">
          <GameArtwork
            src={deal.imageUrl}
            fallbackSrc={deal.fallbackImageUrl}
            alt={`${deal.title} showcase artwork`}
            title={deal.title}
            platform={deal.platform}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#9BA3B0]">
            <span className="font-semibold text-emerald-400">{deal.platform}</span>
            <span aria-hidden="true">·</span>
            <span>{deal.category}</span>
            <span aria-hidden="true">·</span>
            <span>{deal.drm}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{formatTimeRemaining(deal.expiresAt)}</span>
          </div>

          <h2
            id="deal-modal-title"
            className="mt-2 font-display text-2xl font-bold text-[#F3F5F8] sm:text-3xl"
          >
            {deal.title}
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-[#B2BAC7] sm:text-base">
            {deal.description}
          </p>

          <div className="mt-6 border-t border-[#1E232D] pt-5">
            <h3 className="text-sm font-semibold text-[#F3F5F8]">How to claim at 100% off</h3>
            <ol className="mt-3 space-y-2 text-sm text-[#9BA3B0]">
              {deal.instructions.map((step, index) => (
                <li key={index} className="flex gap-3">
                  <span className="font-mono tabular-nums text-xs font-semibold text-emerald-400 pt-0.5">
                    0{index + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#1E232D] pt-5">
            <div className="flex items-baseline gap-3">
              <span className="font-mono tabular-nums text-2xl font-semibold text-emerald-400">
                $0.00
              </span>
              <span className="font-mono tabular-nums text-sm text-[#6E7787] line-through">
                {formatUsd(deal.originalPrice)}
              </span>
              <span className="text-xs font-medium text-[#9BA3B0]">100% savings</span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onToggleSave(deal.id)}
                className="inline-flex items-center gap-2 rounded-lg border border-[#272D3C] bg-[#161A23] px-4 py-2.5 text-sm font-medium text-[#F3F5F8] whitespace-nowrap shrink-0 transition-colors hover:border-[#3A4358] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                {isSaved ? (
                  <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                ) : (
                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{isSaved ? 'Saved in Queue' : 'Save Deal'}</span>
              </button>

              <a
                href={deal.claimUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-[#06120D] whitespace-nowrap shrink-0 transition-colors hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                <span>Claim on {deal.platform}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
