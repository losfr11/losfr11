import {Bookmark} from 'lucide-react';

interface HeaderProps {
  savedCount: number;
  onOpenSaved: () => void;
  onQuickFilterExpiring: () => void;
  onResetAll: () => void;
}

export function Header({
  savedCount,
  onOpenSaved,
  onQuickFilterExpiring,
  onResetAll,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#1B202B] bg-[#0B0D11]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          onClick={onResetAll}
          className="font-display text-xl font-bold tracking-tight text-[#F3F5F8] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-sm"
        >
          ZeroDrop
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#9BA3B0]"
        >
          <a
            href="#catalog"
            onClick={onResetAll}
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#F3F5F8] hover:underline underline-offset-4"
          >
            All Deals
          </a>
          <a
            href="#catalog"
            onClick={onQuickFilterExpiring}
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#F3F5F8] hover:underline underline-offset-4"
          >
            Expiring Soon
          </a>
          <a
            href="#platforms"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#F3F5F8] hover:underline underline-offset-4"
          >
            Platforms
          </a>
          <a
            href="#guide"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#F3F5F8] hover:underline underline-offset-4"
          >
            Claim Guide
          </a>
          <a
            href="#download-app"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#F3F5F8] hover:underline underline-offset-4"
          >
            Get App
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenSaved}
            aria-label={`Open saved games list (${savedCount} saved)`}
            className="inline-flex items-center gap-2 rounded-lg border border-[#252B39] bg-[#141821] px-4 py-2 text-sm font-medium text-[#F3F5F8] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-emerald-500/50 hover:bg-[#191F2B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <Bookmark className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span>Saved</span>
            <span className="font-mono tabular-nums text-emerald-400">({savedCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
