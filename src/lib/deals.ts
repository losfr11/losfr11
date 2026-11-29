export type GamePlatform =
  | 'Steam'
  | 'Epic Games'
  | 'GOG'
  | 'Ubisoft'
  | 'itch.io'
  | 'IndieGala'
  | 'Humble'
  | 'Prime Gaming'
  | 'Other';

export type DealCategory = 'Full Game' | 'DLC & Expansion' | 'Early Access';

export type SortOption = 'ending-soon' | 'highest-value' | 'newest' | 'title-asc';

export interface FreeGameDeal {
  id: string;
  title: string;
  platform: GamePlatform;
  category: DealCategory;
  genre: string;
  originalPrice: number;
  discountPercent: 100;
  description: string;
  instructions: string[];
  claimUrl: string;
  imageUrl: string;
  fallbackImageUrl: string;
  expiresAt: string | null;
  publishedAt: string;
  drm: string;
  source: 'live' | 'catalog';
  featured?: boolean;
}

export interface DealFilterOptions {
  platform: GamePlatform | 'All';
  search: string;
  sortBy: SortOption;
  includeDlc: boolean;
  onlyExpiringSoon: boolean;
}

export interface DealStats {
  totalActive: number;
  totalRetailValue: number;
  expiringSoonCount: number;
  platformCount: number;
}

export const ALL_PLATFORMS: GamePlatform[] = [
  'Steam',
  'Epic Games',
  'GOG',
  'itch.io',
  'IndieGala',
  'Humble',
  'Ubisoft',
  'Prime Gaming',
  'Other',
];

const SAFE_FALLBACK_URL = 'https://store.steampowered.com';

export function sanitizeExternalUrl(rawUrl: string | null | undefined): string {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return SAFE_FALLBACK_URL;
  }
  const trimmed = rawUrl.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return SAFE_FALLBACK_URL;
  }
  return SAFE_FALLBACK_URL;
}

export function normalizePlatform(rawPlatform: string | null | undefined): GamePlatform {
  const value = (rawPlatform ?? '').toLowerCase();
  if (value.includes('steam')) return 'Steam';
  if (value.includes('epic')) return 'Epic Games';
  if (value.includes('gog')) return 'GOG';
  if (value.includes('ubisoft') || value.includes('uplay')) return 'Ubisoft';
  if (value.includes('itch')) return 'itch.io';
  if (value.includes('indiegala')) return 'IndieGala';
  if (value.includes('humble')) return 'Humble';
  if (value.includes('prime') || value.includes('amazon')) return 'Prime Gaming';
  return 'Other';
}

export function canonicalizeTitleKey(title: string): string {
  return title
    .toLowerCase()
    .replace(/\((steam|epic games|gog|itch\.io|indiegala|stove|ubisoft)[^)]*\)/gi, '')
    .replace(/\bkey\b/gi, '')
    .replace(/\bpart\s+ii\b/g, 'part 2')
    .replace(/\bpart\s+iii\b/g, 'part 3')
    .replace(/\bpart\s+iv\b/g, 'part 4')
    .replace(/[^a-z0-9]/g, '');
}

export function parsePriceUsd(raw: string | number | null | undefined): number {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) && raw >= 0 ? Math.round(raw * 100) / 100 : 0;
  }
  if (!raw || typeof raw !== 'string') return 0;
  const cleaned = raw.replace(/[^0-9.]/g, '');
  if (!cleaned) return 0;
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed * 100) / 100 : 0;
}

export function isExpiringWithinHours(
  expiresAt: string | null,
  hours: number,
  nowMs: number = Date.now(),
): boolean {
  if (!expiresAt) return false;
  const targetMs = Date.parse(expiresAt);
  if (Number.isNaN(targetMs)) return false;
  const diffMs = targetMs - nowMs;
  return diffMs > 0 && diffMs <= hours * 3600 * 1000;
}

export function isDealActive(expiresAt: string | null, nowMs: number = Date.now()): boolean {
  if (!expiresAt) return true;
  const targetMs = Date.parse(expiresAt);
  if (Number.isNaN(targetMs)) return true;
  return targetMs > nowMs;
}

export function formatTimeRemaining(
  expiresAt: string | null,
  nowMs: number = Date.now(),
): string {
  if (!expiresAt) return 'Limited drop';
  const targetMs = Date.parse(expiresAt);
  if (Number.isNaN(targetMs)) return 'Limited drop';
  const diffMs = targetMs - nowMs;
  if (diffMs <= 0) return 'Ended';

  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days >= 1) {
    return `${days}d ${hours}h left`;
  }
  if (hours >= 1) {
    return `${hours}h ${minutes}m left`;
  }
  return `${Math.max(1, minutes)}m left`;
}

export function formatUsd(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function filterAndSortDeals(
  deals: FreeGameDeal[],
  options: DealFilterOptions,
  nowMs: number = Date.now(),
): FreeGameDeal[] {
  const query = options.search.trim().toLowerCase();

  const filtered = deals.filter((deal) => {
    if (!isDealActive(deal.expiresAt, nowMs)) return false;
    if (!options.includeDlc && deal.category === 'DLC & Expansion') return false;
    if (options.platform !== 'All' && deal.platform !== options.platform) return false;
    if (options.onlyExpiringSoon && !isExpiringWithinHours(deal.expiresAt, 48, nowMs)) {
      return false;
    }
    if (query) {
      const haystack = `${deal.title} ${deal.platform} ${deal.genre} ${deal.description} ${deal.drm}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (options.sortBy) {
      case 'highest-value':
        return b.originalPrice - a.originalPrice || a.title.localeCompare(b.title);
      case 'newest': {
        const aTime = Date.parse(a.publishedAt) || 0;
        const bTime = Date.parse(b.publishedAt) || 0;
        return bTime - aTime;
      }
      case 'title-asc':
        return a.title.localeCompare(b.title);
      case 'ending-soon':
      default: {
        const aExp = a.expiresAt ? Date.parse(a.expiresAt) : Number.MAX_SAFE_INTEGER;
        const bExp = b.expiresAt ? Date.parse(b.expiresAt) : Number.MAX_SAFE_INTEGER;
        if (aExp !== bExp) return aExp - bExp;
        return b.originalPrice - a.originalPrice;
      }
    }
  });
}

export function computeDealStats(
  deals: FreeGameDeal[],
  nowMs: number = Date.now(),
): DealStats {
  const active = deals.filter((deal) => isDealActive(deal.expiresAt, nowMs));
  const platforms = new Set<GamePlatform>();
  let totalRetailValue = 0;
  let expiringSoonCount = 0;

  for (const deal of active) {
    platforms.add(deal.platform);
    totalRetailValue += deal.originalPrice;
    if (isExpiringWithinHours(deal.expiresAt, 48, nowMs)) {
      expiringSoonCount += 1;
    }
  }

  return {
    totalActive: active.length,
    totalRetailValue: Math.round(totalRetailValue * 100) / 100,
    expiringSoonCount,
    platformCount: platforms.size,
  };
}

export function calculateSavedTotal(deals: FreeGameDeal[], savedIds: string[]): number {
  const idSet = new Set(savedIds);
  let sum = 0;
  for (const deal of deals) {
    if (idSet.has(deal.id)) {
      sum += deal.originalPrice;
    }
  }
  return Math.round(sum * 100) / 100;
}

export function getGenreArtworkFallback(genre: string): string {
  const g = genre.toLowerCase();
  if (g.includes('sci-fi') || g.includes('space') || g.includes('rpg')) {
    return '/src/assets/images/game_scifi_odyssey_1795949680122.jpg';
  }
  if (g.includes('tactic') || g.includes('medieval') || g.includes('fantasy')) {
    return '/src/assets/images/game_medieval_tactics_1795949680940.jpg';
  }
  if (g.includes('stealth') || g.includes('shooter') || g.includes('action')) {
    return '/src/assets/images/game_cyber_stealth_1795949681406.jpg';
  }
  if (g.includes('racing') || g.includes('sport') || g.includes('sim')) {
    return '/src/assets/images/game_racing_sim_1795949681650.jpg';
  }
  if (g.includes('strategy') || g.includes('city') || g.includes('builder')) {
    return '/src/assets/images/game_strategy_colony_1795949681703.jpg';
  }
  return '/src/assets/images/game_indie_metroidvania_1795949681198.jpg';
}
