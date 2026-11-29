import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSavedTotal,
  canonicalizeTitleKey,
  computeDealStats,
  filterAndSortDeals,
  formatTimeRemaining,
  normalizePlatform,
  parsePriceUsd,
  sanitizeExternalUrl,
} from './deals';
import {buildCatalogDeals} from './seedDeals';

test('sanitizeExternalUrl allows https/http and blocks unsafe schemes', () => {
  assert.equal(
    sanitizeExternalUrl('https://store.steampowered.com/app/123'),
    'https://store.steampowered.com/app/123',
  );
  assert.equal(
    sanitizeExternalUrl('javascript:alert(1)'),
    'https://store.steampowered.com',
  );
  assert.equal(
    sanitizeExternalUrl('data:text/html,<script>alert(1)</script>'),
    'https://store.steampowered.com',
  );
  assert.equal(sanitizeExternalUrl(''), 'https://store.steampowered.com');
});

test('normalizePlatform maps store labels accurately', () => {
  assert.equal(normalizePlatform('Epic Games Store'), 'Epic Games');
  assert.equal(normalizePlatform('PC, Steam'), 'Steam');
  assert.equal(normalizePlatform('GOG.com'), 'GOG');
  assert.equal(normalizePlatform('Ubisoft Connect'), 'Ubisoft');
  assert.equal(normalizePlatform('itch.io'), 'itch.io');
  assert.equal(normalizePlatform('IndieGala Giveaway'), 'IndieGala');
  assert.equal(normalizePlatform('Humble Bundle'), 'Humble');
  assert.equal(normalizePlatform('Amazon Prime Gaming'), 'Prime Gaming');
  assert.equal(normalizePlatform('Unknown Store'), 'Other');
});

test('canonicalizeTitleKey normalizes Roman numerals and store tags', () => {
  assert.equal(
    canonicalizeTitleKey('Contractor: The Clean Up Part 2'),
    canonicalizeTitleKey('Contractor: The Clean Up Part II'),
  );
});

test('parsePriceUsd extracts clean decimal values', () => {
  assert.equal(parsePriceUsd('$29.99'), 29.99);
  assert.equal(parsePriceUsd('19.95 USD'), 19.95);
  assert.equal(parsePriceUsd('N/A'), 0);
  assert.equal(parsePriceUsd(14.995), 15);
});

test('filterAndSortDeals excludes DLC by default and filters by platform & search', () => {
  const fixedNow = Date.parse('2026-11-29T10:00:00Z');
  const deals = buildCatalogDeals(fixedNow);

  const defaultFullGames = filterAndSortDeals(
    deals,
    {
      platform: 'All',
      search: '',
      sortBy: 'ending-soon',
      includeDlc: false,
      onlyExpiringSoon: false,
    },
    fixedNow,
  );
  assert.equal(defaultFullGames.some((d) => d.category === 'DLC & Expansion'), false);
  assert.equal(defaultFullGames.length, 11);

  const steamWithDlc = filterAndSortDeals(
    deals,
    {
      platform: 'Steam',
      search: '',
      sortBy: 'highest-value',
      includeDlc: true,
      onlyExpiringSoon: false,
    },
    fixedNow,
  );
  assert.equal(steamWithDlc.length, 3);
  assert.equal(steamWithDlc[0].originalPrice, 39.99);

  const searchMatches = filterAndSortDeals(
    deals,
    {
      platform: 'All',
      search: 'Blackglass',
      sortBy: 'ending-soon',
      includeDlc: false,
      onlyExpiringSoon: false,
    },
    fixedNow,
  );
  assert.equal(searchMatches.length, 1);
  assert.equal(searchMatches[0].platform, 'GOG');
});

test('computeDealStats and calculateSavedTotal compute accurate totals', () => {
  const fixedNow = Date.parse('2026-11-29T10:00:00Z');
  const deals = buildCatalogDeals(fixedNow);
  const fullGames = deals.filter((d) => d.category !== 'DLC & Expansion');

  const stats = computeDealStats(fullGames, fixedNow);
  assert.equal(stats.totalActive, 11);
  assert.equal(stats.platformCount, 7);
  assert.ok(stats.expiringSoonCount >= 4);
  assert.ok(stats.totalRetailValue > 250);

  const savedSum = calculateSavedTotal(deals, ['epic-orbital-horizon', 'steam-citadel-oath']);
  assert.equal(savedSum, 79.98);
});

test('formatTimeRemaining formats days, hours, minutes, and ended states', () => {
  const now = Date.parse('2026-11-29T10:00:00Z');
  assert.equal(formatTimeRemaining(new Date(now + 26 * 3600 * 1000).toISOString(), now), '1d 2h left');
  assert.equal(formatTimeRemaining(new Date(now + 5 * 3600 * 1000 + 15 * 60000).toISOString(), now), '5h 15m left');
  assert.equal(formatTimeRemaining(new Date(now - 60000).toISOString(), now), 'Ended');
  assert.equal(formatTimeRemaining(null, now), 'Limited drop');
});
