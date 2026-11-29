import {useCallback, useEffect, useMemo, useState} from 'react';
import {RefreshCw, Search, X} from 'lucide-react';
import {
  ALL_PLATFORMS,
  FreeGameDeal,
  GamePlatform,
  SortOption,
  computeDealStats,
  filterAndSortDeals,
} from './lib/deals';
import {buildCatalogDeals} from './lib/seedDeals';
import {Header} from './components/Header';
import {HeroSpotlight} from './components/HeroSpotlight';
import {DealCard} from './components/DealCard';
import {PlatformDirectory} from './components/PlatformDirectory';
import {DealDetailModal} from './components/DealDetailModal';
import {SavedDrawer} from './components/SavedDrawer';
import {AppDownloadSection} from './components/AppDownloadSection';
import {AppDownloadModal} from './components/AppDownloadModal';
import {usePWAInstall} from './hooks/usePWAInstall';
import {AppPlatformTarget} from './lib/appInstall';

const SAVED_STORAGE_KEY = 'zerodrop_saved_deals_v1';

interface ApiDealsResponse {
  deals: FreeGameDeal[];
  sourceMode: 'live' | 'catalog' | 'hybrid';
  syncedAt: string;
}

function loadSavedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [deals, setDeals] = useState<FreeGameDeal[]>(() => buildCatalogDeals());
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [syncedAt, setSyncedAt] = useState<string | null>(null);
  const [sourceMode, setSourceMode] = useState<'live' | 'catalog' | 'hybrid'>('catalog');

  const [selectedPlatform, setSelectedPlatform] = useState<GamePlatform | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('ending-soon');
  const [includeDlc, setIncludeDlc] = useState<boolean>(false);
  const [onlyExpiringSoon, setOnlyExpiringSoon] = useState<boolean>(false);

  const [savedIds, setSavedIds] = useState<string[]>(() => loadSavedIds());
  const [selectedDeal, setSelectedDeal] = useState<FreeGameDeal | null>(null);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [appModalOpen, setAppModalOpen] = useState<boolean>(false);
  const [appTarget, setAppTarget] = useState<AppPlatformTarget>('windows');

  const {isInstallable, isInstalled, isOnline, install} = usePWAInstall();

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedIds]);

  const fetchDeals = useCallback(async (forceRefresh: boolean = false) => {
    if (forceRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setErrorMessage(null);

    try {
      const endpoint = forceRefresh ? '/api/deals?refresh=1' : '/api/deals';
      const response = await fetch(endpoint);
      if (!response.ok) {
        throw new Error('Failed to retrieve deals');
      }
      const data = (await response.json()) as ApiDealsResponse;
      if (Array.isArray(data.deals) && data.deals.length > 0) {
        setDeals(data.deals);
        setSourceMode(data.sourceMode);
        setSyncedAt(data.syncedAt);
      }
    } catch {
      setErrorMessage('Live feed unreachable right now — showing verified catalog deals.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDeals(false);
  }, [fetchDeals]);

  const toggleSave = useCallback((dealId: string) => {
    setSavedIds((prev) =>
      prev.includes(dealId) ? prev.filter((id) => id !== dealId) : [...prev, dealId],
    );
  }, []);

  const clearSaved = useCallback(() => {
    setSavedIds([]);
  }, []);

  const resetFilters = useCallback(() => {
    setSelectedPlatform('All');
    setSearchQuery('');
    setSortBy('ending-soon');
    setIncludeDlc(false);
    setOnlyExpiringSoon(false);
  }, []);

  const handleQuickExpiring = useCallback(() => {
    setSelectedPlatform('All');
    setOnlyExpiringSoon(true);
    setSortBy('ending-soon');
  }, []);

  const fullGameDeals = useMemo(
    () => deals.filter((deal) => includeDlc || deal.category !== 'DLC & Expansion'),
    [deals, includeDlc],
  );

  const stats = useMemo(() => computeDealStats(fullGameDeals), [fullGameDeals]);

  const featuredDeal = useMemo(() => {
    const explicit = deals.find((d) => d.featured && d.category === 'Full Game');
    if (explicit) return explicit;
    return [...deals]
      .filter((d) => d.category === 'Full Game')
      .sort((a, b) => b.originalPrice - a.originalPrice)[0] ?? deals[0] ?? null;
  }, [deals]);

  const filteredDeals = useMemo(
    () =>
      filterAndSortDeals(deals, {
        platform: selectedPlatform,
        search: searchQuery,
        sortBy,
        includeDlc,
        onlyExpiringSoon,
      }),
    [deals, selectedPlatform, searchQuery, sortBy, includeDlc, onlyExpiringSoon],
  );

  const countsByPlatform = useMemo(() => {
    const counts: Record<string, number> = {All: fullGameDeals.length};
    for (const deal of fullGameDeals) {
      counts[deal.platform] = (counts[deal.platform] ?? 0) + 1;
    }
    return counts;
  }, [fullGameDeals]);

  const visiblePlatformTabs = useMemo(() => {
    return ALL_PLATFORMS.filter((platform) => (countsByPlatform[platform] ?? 0) > 0);
  }, [countsByPlatform]);

  const hasActiveFilters =
    selectedPlatform !== 'All' ||
    searchQuery.trim().length > 0 ||
    onlyExpiringSoon ||
    includeDlc;

  return (
    <div className="min-h-screen bg-[#0B0D11] text-[#F3F5F8]">
      <Header
        savedCount={savedIds.length}
        onOpenSaved={() => setDrawerOpen(true)}
        onQuickFilterExpiring={handleQuickExpiring}
        onResetAll={resetFilters}
      />

      <main>
        <HeroSpotlight
          deal={featuredDeal}
          stats={stats}
          isSaved={featuredDeal ? savedIds.includes(featuredDeal.id) : false}
          onInspect={(deal) => setSelectedDeal(deal)}
          onToggleSave={toggleSave}
        />

        <section
          id="catalog"
          aria-labelledby="catalog-heading"
          className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2
                id="catalog-heading"
                className="font-display text-2xl font-bold tracking-tight text-[#F3F5F8] sm:text-3xl"
              >
                Current 100% Discounts
              </h2>
              <p className="mt-1 text-sm text-[#9BA3B0]">
                <span className="font-mono tabular-nums text-[#D0D6E0]">{filteredDeals.length}</span>{' '}
                {filteredDeals.length === 1 ? 'PC release' : 'PC releases'} at $0.00
                {syncedAt ? (
                  <>
                    <span className="mx-2 text-[#475063]" aria-hidden="true">·</span>
                    <span>
                      {sourceMode === 'live'
                        ? 'Synced with live storefronts'
                        : sourceMode === 'hybrid'
                          ? 'Live + verified catalog'
                          : 'Verified catalog'}
                    </span>
                  </>
                ) : null}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setOnlyExpiringSoon((prev) => !prev)}
                aria-pressed={onlyExpiringSoon}
                className={`rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  onlyExpiringSoon
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                    : 'border-[#252B39] bg-[#12151C] text-[#CBD2DD] hover:border-[#374054]'
                }`}
              >
                Expiring &lt; 48h
              </button>

              <button
                type="button"
                onClick={() => setIncludeDlc((prev) => !prev)}
                aria-pressed={includeDlc}
                className={`rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  includeDlc
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                    : 'border-[#252B39] bg-[#12151C] text-[#CBD2DD] hover:border-[#374054]'
                }`}
              >
                Include DLC
              </button>

              <button
                type="button"
                onClick={() => fetchDeals(true)}
                disabled={refreshing}
                aria-label="Refresh free games feed"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#252B39] bg-[#12151C] px-3.5 py-2 text-xs font-medium text-[#CBD2DD] whitespace-nowrap shrink-0 transition-colors hover:border-[#374054] hover:text-white disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{refreshing ? 'Refreshing' : 'Refresh'}</span>
              </button>
            </div>
          </div>

          {errorMessage && (
            <div
              role="status"
              className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200"
            >
              {errorMessage}
            </div>
          )}

          <div className="mt-6 flex flex-col gap-4 border-y border-[#1B202B] py-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Filter by PC platform"
              className="flex flex-wrap items-center gap-1.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedPlatform === 'All'}
                onClick={() => setSelectedPlatform('All')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  selectedPlatform === 'All'
                    ? 'bg-emerald-500 text-[#06120D] font-semibold'
                    : 'bg-[#12151C] text-[#9BA3B0] hover:bg-[#191E28] hover:text-[#F3F5F8]'
                }`}
              >
                All Platforms ({countsByPlatform.All ?? 0})
              </button>

              {visiblePlatformTabs.map((platform) => (
                <button
                  key={platform}
                  type="button"
                  role="tab"
                  aria-selected={selectedPlatform === platform}
                  onClick={() => setSelectedPlatform(platform)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                    selectedPlatform === platform
                      ? 'bg-emerald-500 text-[#06120D] font-semibold'
                      : 'bg-[#12151C] text-[#9BA3B0] hover:bg-[#191E28] hover:text-[#F3F5F8]'
                  }`}
                >
                  {platform} ({countsByPlatform[platform] ?? 0})
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1 sm:w-64">
                <label htmlFor="deal-search" className="sr-only">
                  Search free PC games
                </label>
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6E7787]"
                  aria-hidden="true"
                />
                <input
                  id="deal-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search title, genre, DRM..."
                  className="h-10 w-full rounded-lg border border-[#252B39] bg-[#12151C] pr-9 pl-9 text-sm text-[#F3F5F8] placeholder-[#6E7787] focus:border-emerald-500/60 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search query"
                    className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-[#8C95A6] hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div>
                <label htmlFor="deal-sort" className="sr-only">
                  Sort deals
                </label>
                <select
                  id="deal-sort"
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value as SortOption)}
                  className="h-10 w-full rounded-lg border border-[#252B39] bg-[#12151C] px-3 text-sm text-[#F3F5F8] focus:border-emerald-500/60 focus:outline-none sm:w-auto"
                >
                  <option value="ending-soon">Sort: Ending Soon</option>
                  <option value="highest-value">Sort: Highest Value</option>
                  <option value="newest">Sort: Recently Added</option>
                  <option value="title-asc">Sort: Title A–Z</option>
                </select>
              </div>
            </div>
          </div>

          {loading && deals.length === 0 ? (
            <div
              className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
              aria-label="Loading deals"
            >
              {Array.from({length: 6}).map((_, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-xl border border-[#1E232D] bg-[#12151C]"
                >
                  <div className="aspect-[16/9] w-full animate-pulse bg-[#181C26]" />
                  <div className="space-y-3 p-5">
                    <div className="h-3 w-1/2 rounded bg-[#1B202B]" />
                    <div className="h-5 w-3/4 rounded bg-[#1B202B]" />
                    <div className="h-4 w-full rounded bg-[#1B202B]" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredDeals.length === 0 ? (
            <div className="mt-10 rounded-xl border border-[#1E232D] bg-[#12151C] px-6 py-14 text-center">
              <h3 className="font-display text-lg font-semibold text-[#F3F5F8]">
                No matching 100% discounts found
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#9BA3B0]">
                Try clearing your search term or switching back to all PC storefronts.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 inline-flex items-center rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-[#06120D] transition-colors hover:bg-emerald-400"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div
              data-testid="deals-grid"
              className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {filteredDeals.map((deal) => (
                <DealCard
                  key={deal.id}
                  deal={deal}
                  isSaved={savedIds.includes(deal.id)}
                  onInspect={(item) => setSelectedDeal(item)}
                  onToggleSave={toggleSave}
                />
              ))}
            </div>
          )}
        </section>

        <PlatformDirectory
          countsByPlatform={countsByPlatform}
          onSelectPlatform={(platform) => {
            setSelectedPlatform(platform);
            setOnlyExpiringSoon(false);
          }}
        />

        <AppDownloadSection
          isInstalled={isInstalled}
          onSelectPlatformApp={(platform) => {
            setAppTarget(platform);
            setAppModalOpen(true);
          }}
        />
      </main>

      <footer className="border-t border-[#1B202B] bg-[#0B0D11]">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-[#7E8798] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p>ZeroDrop — PC 100% Discount Directory. Links direct to official PC storefronts.</p>
          <div className="flex items-center gap-6">
            <a href="#top" className="hover:text-[#F3F5F8]">
              Top
            </a>
            <a href="#catalog" className="hover:text-[#F3F5F8]">
              Catalog
            </a>
            <a href="#platforms" className="hover:text-[#F3F5F8]">
              Platforms
            </a>
            <a href="#download-app" className="hover:text-[#F3F5F8]">
              Get App
            </a>
          </div>
        </div>
      </footer>

      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-4 left-4 z-40 rounded-lg border border-amber-500/40 bg-[#141821] px-3.5 py-2 text-xs font-medium text-amber-200 shadow-lg"
        >
          Offline Mode — Showing cached catalog
        </div>
      )}

      <DealDetailModal
        deal={selectedDeal}
        isSaved={selectedDeal ? savedIds.includes(selectedDeal.id) : false}
        onClose={() => setSelectedDeal(null)}
        onToggleSave={toggleSave}
      />

      <SavedDrawer
        open={drawerOpen}
        deals={deals}
        savedIds={savedIds}
        onClose={() => setDrawerOpen(false)}
        onRemoveSaved={toggleSave}
        onClearSaved={clearSaved}
        onInspect={(deal) => setSelectedDeal(deal)}
      />

      <AppDownloadModal
        open={appModalOpen}
        initialPlatform={appTarget}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        onInstallPrompt={install}
        onClose={() => setAppModalOpen(false)}
      />
    </div>
  );
}
