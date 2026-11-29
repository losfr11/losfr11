import {Download} from 'lucide-react';
import {AppPlatformTarget} from '../lib/appInstall';

interface AppDownloadSectionProps {
  isInstalled: boolean;
  onSelectPlatformApp: (platform: AppPlatformTarget) => void;
}

export function WindowsIcon({className = 'h-4 w-4'}: {className?: string}) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M3 4.5L10.8 3.4V11.2H3V4.5ZM11.8 3.2L21 1.9V11.2H11.8V3.2ZM3 12.2H10.8V20.1L3 19V12.2ZM11.8 12.2H21V21.5L11.8 20.2V12.2Z" />
    </svg>
  );
}

export function AndroidIcon({className = 'h-4 w-4'}: {className?: string}) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.6 9.48l1.43-2.48a.5.5 0 00-.86-.5l-1.46 2.52a8.96 8.96 0 00-9.42 0L5.83 6.5a.5.5 0 00-.86.5L6.4 9.48A8.5 8.5 0 003 16h18a8.5 8.5 0 00-3.4-6.52zM8.5 13.75a1 1 0 110-2 1 1 0 010 2zm7 0a1 1 0 110-2 1 1 0 010 2z" />
    </svg>
  );
}

export function AppleIcon({className = 'h-4 w-4'}: {className?: string}) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
    </svg>
  );
}

export function AppDownloadSection({
  isInstalled,
  onSelectPlatformApp,
}: AppDownloadSectionProps) {
  return (
    <section
      id="download-app"
      aria-labelledby="download-app-heading"
      className="border-t border-[#1B202B] bg-[#0F1218]"
    >
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-md">
            <p className="text-xs font-medium tracking-wide text-emerald-400">
              Desktop &amp; Mobile App
            </p>
            <h2
              id="download-app-heading"
              className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F3F5F8] sm:text-3xl [text-wrap:balance]"
            >
              Download ZeroDrop for Your Device
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#9BA3B0]">
              {isInstalled
                ? 'ZeroDrop is currently running as an installed app. You can still download shortcuts or install on your other devices.'
                : 'Install ZeroDrop directly on Windows, Android, or iPhone to launch free game drop alerts in a standalone window with offline catalog support.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:flex-nowrap">
            <button
              type="button"
              onClick={() => onSelectPlatformApp('windows')}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-[#06120D] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              <WindowsIcon className="h-4 w-4" />
              <span>Download for Windows</span>
              <Download className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onSelectPlatformApp('android')}
              className="inline-flex items-center gap-2 rounded-lg border border-[#272D3C] bg-[#141821] px-4 py-2.5 text-sm font-semibold text-[#F3F5F8] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-emerald-500/50 hover:bg-[#191F2B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <AndroidIcon className="h-4 w-4 text-emerald-400" />
              <span>Download for Android</span>
              <Download className="h-4 w-4 text-[#9BA3B0]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onSelectPlatformApp('ios')}
              className="inline-flex items-center gap-2 rounded-lg border border-[#272D3C] bg-[#141821] px-4 py-2.5 text-sm font-semibold text-[#F3F5F8] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-emerald-500/50 hover:bg-[#191F2B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <AppleIcon className="h-4 w-4 text-[#F3F5F8]" />
              <span>Download for iPhone</span>
              <Download className="h-4 w-4 text-[#9BA3B0]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
