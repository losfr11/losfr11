import {GamePlatform} from '../lib/deals';

interface PlatformDirectoryProps {
  countsByPlatform: Record<string, number>;
  onSelectPlatform: (platform: GamePlatform) => void;
}

const PLATFORM_INFO: Array<{
  name: GamePlatform;
  cadence: string;
  drmNote: string;
  summary: string;
}> = [
  {
    name: 'Steam',
    cadence: 'Publisher & weekend drops',
    drmNote: 'Permanent Steam license',
    summary:
      'Limited-time 100% publisher promotions added directly to your Steam account with full cloud saves and achievements.',
  },
  {
    name: 'Epic Games',
    cadence: 'Weekly Thursday rotation',
    drmNote: 'Epic Games Launcher',
    summary:
      'Guaranteed weekly $0.00 releases rotating every Thursday at 11:00 AM ET, redeemable with zero payment method required.',
  },
  {
    name: 'GOG',
    cadence: 'Seasonal & flash giveaways',
    drmNote: 'DRM-Free offline installers',
    summary:
      'Curated classic and indie 100% giveaways that provide standalone offline installers with no online activation check.',
  },
  {
    name: 'Humble',
    cadence: 'Limited-key storefront promos',
    drmNote: 'Redeemable Steam keys',
    summary:
      'Time-boxed storefront giveaways issuing official Steam keys while promotional key allocations remain in stock.',
  },
  {
    name: 'Ubisoft',
    cadence: 'Anniversary & event drops',
    drmNote: 'Ubisoft Connect PC',
    summary:
      'First-party PC catalog promotions claimed directly through the Ubisoft Store or Ubisoft Connect desktop client.',
  },
  {
    name: 'itch.io',
    cadence: 'Creator 100% sales',
    drmNote: 'DRM-Free archive',
    summary:
      'Independent developer-run 100% discounts on full indie releases and experimental builds, claimable to your library.',
  },
  {
    name: 'IndieGala',
    cadence: 'Weekly showcase freebies',
    drmNote: 'DRM-Free PC builds',
    summary:
      'Rotating weekly indie showcase giveaways claimable directly into your IndieGala showcase library for DRM-free download.',
  },
];

export function PlatformDirectory({
  countsByPlatform,
  onSelectPlatform,
}: PlatformDirectoryProps) {
  const visiblePlatforms = [...PLATFORM_INFO]
    .sort((a, b) => (countsByPlatform[b.name] ?? 0) - (countsByPlatform[a.name] ?? 0))
    .slice(0, 6);

  return (
    <section id="platforms" className="border-t border-[#1B202B] bg-[#0B0D11]">
      <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#F3F5F8] sm:text-3xl [text-wrap:balance]">
            Covered PC Storefronts
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#9BA3B0] sm:text-base">
            Every listing tracks verified temporary 100% discounts where you keep the full PC license permanently after claiming.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-8 border-t border-[#1B202B] pt-8 md:grid-cols-2 lg:grid-cols-3">
          {visiblePlatforms.map((item) => {
            const activeCount = countsByPlatform[item.name] ?? 0;
            return (
              <div key={item.name} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-display text-lg font-semibold text-[#F3F5F8]">
                      {item.name}
                    </h3>
                    <span className="font-mono tabular-nums text-xs text-emerald-400">
                      {activeCount} active
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#8C95A6]">
                    {item.cadence} · {item.drmNote}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#9BA3B0]">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-4">
                  <a
                    href="#catalog"
                    onClick={() => onSelectPlatform(item.name)}
                    className="inline-flex text-xs font-semibold text-emerald-400 transition-colors hover:text-emerald-300 hover:underline underline-offset-4"
                  >
                    Filter {item.name} deals
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        <div id="guide" className="mt-14 border-t border-[#1B202B] pt-10">
          <h2 className="font-display text-xl font-bold text-[#F3F5F8]">
            Permanent Claim Checklist
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <p className="font-mono tabular-nums text-xs font-semibold text-emerald-400">
                01. Verify $0.00 at Checkout
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#9BA3B0]">
                Confirm the storefront displays a 100% promotional discount rather than a timed free-to-play weekend trial before completing checkout.
              </p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-xs font-semibold text-emerald-400">
                02. Redeem External Keys Early
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#9BA3B0]">
                Humble and Prime Gaming keys often carry a separate redemption deadline on Steam or GOG. Activate generated keys immediately.
              </p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-xs font-semibold text-emerald-400">
                03. Base Game Requirement for DLC
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#9BA3B0]">
                Full games are shown by default. Enable the DLC toggle above only when checking free expansions for titles you already own.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
