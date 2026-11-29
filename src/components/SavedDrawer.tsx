import {useEffect} from 'react';
import {ArrowUpRight, Trash2, X} from 'lucide-react';
import {
  FreeGameDeal,
  calculateSavedTotal,
  formatTimeRemaining,
  formatUsd,
} from '../lib/deals';

interface SavedDrawerProps {
  open: boolean;
  deals: FreeGameDeal[];
  savedIds: string[];
  onClose: () => void;
  onRemoveSaved: (dealId: string) => void;
  onClearSaved: () => void;
  onInspect: (deal: FreeGameDeal) => void;
}

export function SavedDrawer({
  open,
  deals,
  savedIds,
  onClose,
  onRemoveSaved,
  onClearSaved,
  onInspect,
}: SavedDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const savedDeals = deals.filter((deal) => savedIds.includes(deal.id));
  const totalSavings = calculateSavedTotal(deals, savedIds);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="saved-drawer-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[#1E232D] bg-[#0F1218]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#1E232D] px-6 py-5">
          <div>
            <h2 id="saved-drawer-title" className="font-display text-lg font-bold text-[#F3F5F8]">
              Saved Claim Queue
            </h2>
            <p className="mt-0.5 text-xs text-[#8C95A6]">
              <span className="font-mono tabular-nums">{savedDeals.length}</span> titles bookmarked
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved drawer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#242B38] text-[#9BA3B0] transition-colors hover:text-[#F3F5F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {savedDeals.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <p className="text-sm font-medium text-[#D0D6E0]">No saved deals yet</p>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#8C95A6]">
                Bookmark any 100% discounted PC game to track its expiration window and total savings here.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#1B202B]">
              {savedDeals.map((deal) => (
                <li key={deal.id} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-[#8C95A6]">
                        <span className="font-medium text-emerald-400">{deal.platform}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatTimeRemaining(deal.expiresAt)}
                        </span>
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onInspect(deal);
                        }}
                        className="mt-1 block truncate text-left font-display text-sm font-semibold text-[#F3F5F8] hover:text-emerald-300 focus-visible:outline-none focus-visible:underline"
                      >
                        {deal.title}
                      </button>
                      <p className="mt-1 text-xs">
                        <span className="font-mono tabular-nums font-medium text-emerald-400">
                          $0.00
                        </span>{' '}
                        <span className="font-mono tabular-nums text-[#6E7787] line-through">
                          {formatUsd(deal.originalPrice)}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={deal.claimUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Claim ${deal.title}`}
                        className="inline-flex h-9 items-center gap-1 rounded-lg bg-emerald-500 px-3 text-xs font-semibold text-[#06120D] transition-colors hover:bg-emerald-400"
                      >
                        <span>Claim</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onRemoveSaved(deal.id)}
                        aria-label={`Remove ${deal.title} from saved`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#242B38] text-[#8C95A6] transition-colors hover:border-red-500/40 hover:text-red-300"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-[#1E232D] px-6 py-5">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-[#9BA3B0]">Total Saved Value</span>
            <span className="font-mono tabular-nums text-xl font-semibold text-emerald-400">
              {formatUsd(totalSavings)}
            </span>
          </div>
          {savedDeals.length > 0 && (
            <button
              type="button"
              onClick={onClearSaved}
              className="mt-4 w-full rounded-lg border border-[#272D3C] bg-[#161A23] py-2.5 text-xs font-medium text-[#CBD2DD] transition-colors hover:border-[#3A4358] hover:text-white"
            >
              Clear Saved Queue
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
