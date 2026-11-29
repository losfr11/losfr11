import {
  DealCategory,
  FreeGameDeal,
  canonicalizeTitleKey,
  getGenreArtworkFallback,
  normalizePlatform,
  parsePriceUsd,
  sanitizeExternalUrl,
} from '../lib/deals';
import {buildCatalogDeals} from '../lib/seedDeals';

interface CachedFeed {
  deals: FreeGameDeal[];
  sourceMode: 'live' | 'catalog' | 'hybrid';
  syncedAt: string;
  expiresAtMs: number;
}

const CACHE_TTL_MS = 10 * 60 * 1000;
const FETCH_TIMEOUT_MS = 3200;

let cachedFeed: CachedFeed | null = null;

async function fetchJsonWithTimeout<T>(url: string): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'ZeroDrop/1.0',
      },
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

interface EpicPromotionOffer {
  startDate?: string;
  endDate?: string;
  discountSetting?: {
    discountType?: string;
    discountPercentage?: number;
  };
}

interface EpicCatalogItem {
  id?: string;
  title?: string;
  description?: string;
  effectiveDate?: string;
  productSlug?: string;
  urlSlug?: string;
  catalogNs?: {
    mappings?: Array<{pageSlug?: string; pageType?: string}>;
  };
  offerMappings?: Array<{pageSlug?: string; pageType?: string}>;
  keyImages?: Array<{type?: string; url?: string}>;
  price?: {
    totalPrice?: {
      originalPrice?: number;
      discountPrice?: number;
      fmtPrice?: {
        originalPrice?: string;
      };
    };
  };
  promotions?: {
    promotionalOffers?: Array<{
      promotionalOffers?: EpicPromotionOffer[];
    }>;
  };
}

interface EpicFreeGamesResponse {
  data?: {
    Catalog?: {
      searchStore?: {
        elements?: EpicCatalogItem[];
      };
    };
  };
}

async function fetchEpicFreeGames(nowMs: number): Promise<FreeGameDeal[]> {
  const url =
    'https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions?locale=en-US&country=US&allowCountries=US';
  const data = await fetchJsonWithTimeout<EpicFreeGamesResponse>(url);
  const elements = data?.data?.Catalog?.searchStore?.elements;
  if (!Array.isArray(elements)) return [];

  const results: FreeGameDeal[] = [];

  for (const item of elements) {
    const total = item.price?.totalPrice;
    const promoGroups = item.promotions?.promotionalOffers ?? [];
    const activeOffer = promoGroups
      .flatMap((group) => group.promotionalOffers ?? [])
      .find((offer) => {
        const start = offer.startDate ? Date.parse(offer.startDate) : 0;
        const end = offer.endDate ? Date.parse(offer.endDate) : Number.MAX_SAFE_INTEGER;
        return (
          offer.discountSetting?.discountPercentage === 0 &&
          start <= nowMs &&
          end > nowMs
        );
      });

    if (!activeOffer || !item.title || !total || total.discountPrice !== 0) continue;

    const originalUsd = (total.originalPrice ?? 0) / 100;
    if (originalUsd <= 0) continue;

    const slug =
      item.catalogNs?.mappings?.find((m) => m.pageType === 'productHome')?.pageSlug ||
      item.offerMappings?.find((m) => m.pageType === 'productHome')?.pageSlug ||
      item.productSlug ||
      item.urlSlug ||
      '';

    const wideImage =
      item.keyImages?.find((img) => img.type === 'OfferImageWide')?.url ||
      item.keyImages?.find((img) => img.type === 'DieselStoreFrontWide')?.url ||
      item.keyImages?.[0]?.url;

    const fallback = getGenreArtworkFallback('Action RPG');
    const claimUrl = slug
      ? `https://store.epicgames.com/en-US/p/${encodeURIComponent(slug.replace(/^\//, ''))}`
      : 'https://store.epicgames.com/en-US/free-games';

    results.push({
      id: `epic-${item.id || item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      title: item.title,
      platform: 'Epic Games',
      category: 'Full Game',
      genre: 'PC Digital Release',
      originalPrice: Math.round(originalUsd * 100) / 100,
      discountPercent: 100,
      description:
        item.description?.trim() ||
        'Limited-time 100% discount on the Epic Games Store. Claim once to keep forever.',
      instructions: [
        'Open the Epic Games Store product page and sign in to your account.',
        'Select Get to complete the $0.00 checkout before the weekly rotation ends.',
      ],
      claimUrl: sanitizeExternalUrl(claimUrl),
      imageUrl: wideImage ? sanitizeExternalUrl(wideImage) : fallback,
      fallbackImageUrl: fallback,
      expiresAt: activeOffer.endDate ?? null,
      publishedAt: item.effectiveDate ?? new Date(nowMs).toISOString(),
      drm: 'Epic Games Launcher',
      source: 'live',
    });
  }

  return results;
}

interface GamerPowerGiveaway {
  id: number;
  title: string;
  worth: string;
  thumbnail: string;
  image: string;
  description: string;
  instructions: string;
  open_giveaway_url: string;
  giveaway_url?: string;
  published_date: string;
  type: string;
  platforms: string;
  end_date: string;
  status: string;
}

function getPlatformStoreFallback(platform: string): string {
  switch (platform) {
    case 'itch.io':
      return 'https://itch.io/games/on-sale';
    case 'IndieGala':
      return 'https://freebies.indiegala.com';
    case 'GOG':
      return 'https://www.gog.com/en/giveaway';
    case 'Epic Games':
      return 'https://store.epicgames.com/en-US/free-games';
    case 'Steam':
      return 'https://store.steampowered.com/search/?maxprice=free&specials=1';
    default:
      return 'https://www.gamerpower.com/giveaways/pc';
  }
}

async function fetchGamerPowerDeals(nowMs: number): Promise<FreeGameDeal[]> {
  const url = 'https://www.gamerpower.com/api/giveaways?platform=pc&sort-by=value';
  const items = await fetchJsonWithTimeout<GamerPowerGiveaway[]>(url);
  if (!Array.isArray(items)) return [];

  const results: FreeGameDeal[] = [];
  for (const item of items.slice(0, 32)) {
    if (item.status && item.status.toLowerCase() !== 'active') continue;
    const price = parsePriceUsd(item.worth);
    if (price <= 0) continue;

    const rawType = (item.type ?? '').toLowerCase();
    let category: DealCategory = 'Full Game';
    if (rawType.includes('dlc') || rawType.includes('loot')) {
      category = 'DLC & Expansion';
    } else if (rawType.includes('early') || rawType.includes('beta')) {
      category = 'Early Access';
    }

    const platform = normalizePlatform(
      `${item.platforms} ${item.title} ${item.open_giveaway_url} ${item.description}`,
    );
    const cleanedTitle = item.title
      .replace(/\s*\((Steam|Epic Games|GOG|itch\.io|IndieGala|Stove|Ubisoft)[^)]*\)\s*(Key)?\s*(Giveaway)?$/i, '')
      .replace(/\s*\((Steam|Epic Games|GOG|itch\.io|IndieGala|Stove|Ubisoft)[^)]*\)/i, '')
      .replace(/\s*Giveaway$/i, '')
      .trim();

    const parsedEnd =
      item.end_date && item.end_date !== 'N/A' && !Number.isNaN(Date.parse(item.end_date))
        ? new Date(Date.parse(item.end_date)).toISOString()
        : null;

    if (parsedEnd && Date.parse(parsedEnd) <= nowMs) continue;

    const fallback = getGenreArtworkFallback(`${item.title} ${item.description}`);
    const stepList = (item.instructions || '')
      .split(/\r?\n|\d+\.\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 8)
      .slice(0, 4);

    const rawOpenUrl = item.open_giveaway_url || '';
    const resolvedUrl =
      rawOpenUrl.endsWith('/n-a') || !rawOpenUrl
        ? item.giveaway_url && !item.giveaway_url.endsWith('/n-a')
          ? item.giveaway_url
          : getPlatformStoreFallback(platform)
        : rawOpenUrl;

    results.push({
      id: `gp-${item.id}`,
      title: cleanedTitle || item.title,
      platform,
      category,
      genre: category === 'DLC & Expansion' ? 'Add-on / Expansion' : 'PC Giveaway',
      originalPrice: price,
      discountPercent: 100,
      description: item.description?.trim() || '100% discounted PC giveaway currently active.',
      instructions:
        stepList.length > 0
          ? stepList
          : ['Open the store giveaway link and redeem while the 100% discount is active.'],
      claimUrl: sanitizeExternalUrl(resolvedUrl),
      imageUrl: item.image ? sanitizeExternalUrl(item.image) : fallback,
      fallbackImageUrl: fallback,
      expiresAt: parsedEnd,
      publishedAt:
        item.published_date && !Number.isNaN(Date.parse(item.published_date))
          ? new Date(Date.parse(item.published_date)).toISOString()
          : new Date(nowMs).toISOString(),
      drm:
        platform === 'GOG'
          ? 'DRM-Free Installer'
          : platform === 'itch.io' || platform === 'IndieGala'
            ? 'DRM-Free / Store Account'
            : `${platform} Account`,
      source: 'live',
    });
  }

  return results;
}

interface CheapSharkDeal {
  internalName: string;
  title: string;
  dealID: string;
  storeID: string;
  salePrice: string;
  normalPrice: string;
  savings: string;
  thumb: string;
  releaseDate: number;
}

const CHEAPSHARK_STORE_MAP: Record<string, string> = {
  '1': 'Steam',
  '7': 'GOG',
  '11': 'Humble',
  '13': 'Ubisoft',
  '25': 'Epic Games',
};

async function fetchCheapSharkDeals(nowMs: number): Promise<FreeGameDeal[]> {
  const url = 'https://www.cheapshark.com/api/1.0/deals?upperPrice=0&pageSize=20';
  const items = await fetchJsonWithTimeout<CheapSharkDeal[]>(url);
  if (!Array.isArray(items)) return [];

  const results: FreeGameDeal[] = [];
  for (const item of items) {
    const sale = parsePriceUsd(item.salePrice);
    const normal = parsePriceUsd(item.normalPrice);
    const savings = Number.parseFloat(item.savings);
    if (sale !== 0 || normal <= 0 || Number.isNaN(savings) || savings < 99.5) continue;

    const storeName = CHEAPSHARK_STORE_MAP[item.storeID] ?? 'Other';
    const platform = normalizePlatform(storeName);
    const fallback = getGenreArtworkFallback(item.title);

    results.push({
      id: `cs-${item.dealID}`,
      title: item.title,
      platform,
      category: 'Full Game',
      genre: '100% Store Discount',
      originalPrice: normal,
      discountPercent: 100,
      description: `Temporarily discounted 100% off from $${normal.toFixed(2)} to $0.00 on ${platform}.`,
      instructions: [
        `Follow the verified deal link to ${platform}.`,
        'Add the title to your account while the $0.00 promotional price is active.',
      ],
      claimUrl: sanitizeExternalUrl(`https://www.cheapshark.com/redirect?dealID=${encodeURIComponent(item.dealID)}`),
      imageUrl: item.thumb ? sanitizeExternalUrl(item.thumb) : fallback,
      fallbackImageUrl: fallback,
      expiresAt: null,
      publishedAt: new Date(nowMs).toISOString(),
      drm: `${platform} Account`,
      source: 'live',
    });
  }

  return results;
}

function deduplicateDeals(deals: FreeGameDeal[]): FreeGameDeal[] {
  const seen = new Set<string>();
  const deduped: FreeGameDeal[] = [];

  for (const deal of deals) {
    const key = `${canonicalizeTitleKey(deal.title)}::${deal.platform}`;
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(deal);
  }

  return deduped;
}

export async function getAggregatedFreeDeals(forceRefresh: boolean = false): Promise<CachedFeed> {
  const nowMs = Date.now();
  if (!forceRefresh && cachedFeed && cachedFeed.expiresAtMs > nowMs) {
    return cachedFeed;
  }

  const [epicDeals, gpDeals, csDeals] = await Promise.all([
    fetchEpicFreeGames(nowMs),
    fetchGamerPowerDeals(nowMs),
    fetchCheapSharkDeals(nowMs),
  ]);

  const liveMerged = deduplicateDeals([...epicDeals, ...gpDeals, ...csDeals]);

  let finalDeals: FreeGameDeal[];
  let sourceMode: CachedFeed['sourceMode'];

  if (liveMerged.length >= 4) {
    const featuredIdx = liveMerged.reduce((bestIdx, item, idx, arr) => {
      if (item.category !== 'Full Game') return bestIdx;
      const best = arr[bestIdx];
      if (!best || best.category !== 'Full Game') return idx;
      const itemScore = item.originalPrice + (item.platform === 'Epic Games' || item.platform === 'GOG' || item.platform === 'Steam' ? 10 : 0);
      const bestScore = best.originalPrice + (best.platform === 'Epic Games' || best.platform === 'GOG' || best.platform === 'Steam' ? 10 : 0);
      return itemScore > bestScore ? idx : bestIdx;
    }, 0);

    finalDeals = liveMerged.map((deal, index) => ({
      ...deal,
      featured: index === featuredIdx,
    }));
    sourceMode = 'live';
  } else if (liveMerged.length > 0) {
    const fallbackDeals = buildCatalogDeals(nowMs);
    finalDeals = deduplicateDeals([...liveMerged, ...fallbackDeals]).map((deal, index) => ({
      ...deal,
      featured: index === 0,
    }));
    sourceMode = 'hybrid';
  } else {
    finalDeals = buildCatalogDeals(nowMs);
    sourceMode = 'catalog';
  }

  cachedFeed = {
    deals: finalDeals,
    sourceMode,
    syncedAt: new Date(nowMs).toISOString(),
    expiresAtMs: nowMs + CACHE_TTL_MS,
  };

  return cachedFeed;
}
