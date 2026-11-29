import {useEffect, useState} from 'react';
import {Check, Download, Share, X} from 'lucide-react';
import {
  AppPlatformTarget,
  buildWindowsShortcutContent,
} from '../lib/appInstall';
import {AndroidIcon, AppleIcon, WindowsIcon} from './AppDownloadSection';

interface AppDownloadModalProps {
  open: boolean;
  initialPlatform: AppPlatformTarget;
  isInstallable: boolean;
  isInstalled: boolean;
  onInstallPrompt: () => Promise<boolean>;
  onClose: () => void;
}

export function AppDownloadModal({
  open,
  initialPlatform,
  isInstallable,
  isInstalled,
  onInstallPrompt,
  onClose,
}: AppDownloadModalProps) {
  const [activeTab, setActiveTab] = useState<AppPlatformTarget>(initialPlatform);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab(initialPlatform);
    setStatusMessage(null);
  }, [initialPlatform, open]);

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

  const handleBrowserInstall = async () => {
    const accepted = await onInstallPrompt();
    if (accepted) {
      setStatusMessage('ZeroDrop app installation started.');
    }
  };

  const handleDownloadWindowsShortcut = () => {
    const content = buildWindowsShortcutContent(window.location.origin);
    const blob = new Blob([content], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'ZeroDrop.url';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    setStatusMessage('Downloaded ZeroDrop.url shortcut for Windows.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-download-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-xl border border-[#242B38] bg-[#12151C] p-6 shadow-2xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close app download modal"
          className="absolute top-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#242B38] text-[#9BA3B0] transition-colors hover:text-[#F3F5F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <p className="text-xs font-medium text-emerald-400">ZeroDrop App Installer</p>
        <h2
          id="app-download-modal-title"
          className="mt-1 font-display text-2xl font-bold text-[#F3F5F8]"
        >
          Install on Your Device
        </h2>

        <div
          role="tablist"
          aria-label="Select device platform"
          className="mt-5 grid grid-cols-3 gap-2 rounded-lg border border-[#1E232D] bg-[#0B0D11] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'windows'}
            onClick={() => {
              setActiveTab('windows');
              setStatusMessage(null);
            }}
            className={`inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-semibold whitespace-nowrap ${
              activeTab === 'windows'
                ? 'bg-emerald-500 text-[#06120D]'
                : 'text-[#CBD2DD] hover:text-white'
            }`}
          >
            <WindowsIcon className="h-3.5 w-3.5" />
            <span>Windows</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'android'}
            onClick={() => {
              setActiveTab('android');
              setStatusMessage(null);
            }}
            className={`inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-semibold whitespace-nowrap ${
              activeTab === 'android'
                ? 'bg-emerald-500 text-[#06120D]'
                : 'text-[#CBD2DD] hover:text-white'
            }`}
          >
            <AndroidIcon className="h-3.5 w-3.5" />
            <span>Android</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'ios'}
            onClick={() => {
              setActiveTab('ios');
              setStatusMessage(null);
            }}
            className={`inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-semibold whitespace-nowrap ${
              activeTab === 'ios'
                ? 'bg-emerald-500 text-[#06120D]'
                : 'text-[#CBD2DD] hover:text-white'
            }`}
          >
            <AppleIcon className="h-3.5 w-3.5" />
            <span>iPhone</span>
          </button>
        </div>

        <div className="mt-6">
          {activeTab === 'windows' && (
            <div>
              <p className="text-sm leading-relaxed text-[#B2BAC7]">
                Run ZeroDrop as a dedicated Windows desktop app with Start Menu &amp; taskbar pinning and offline deal caching.
              </p>

              <ol className="mt-4 space-y-2.5 text-sm text-[#9BA3B0]">
                <li className="flex gap-3">
                  <span className="font-mono tabular-nums text-xs font-semibold text-emerald-400 pt-0.5">
                    01.
                  </span>
                  <span>
                    In Microsoft Edge or Google Chrome, click the Install icon in the address bar (or Menu &rarr; Apps &rarr; Install ZeroDrop).
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono tabular-nums text-xs font-semibold text-emerald-400 pt-0.5">
                    02.
                  </span>
                  <span>
                    Or download the Windows Desktop Shortcut below to launch ZeroDrop straight from your Desktop.
                  </span>
                </li>
              </ol>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {isInstallable && !isInstalled && (
                  <button
                    type="button"
                    onClick={handleBrowserInstall}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-[#06120D] transition-colors hover:bg-emerald-400"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Install Windows App</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleDownloadWindowsShortcut}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                    isInstallable && !isInstalled
                      ? 'border border-[#272D3C] bg-[#161A23] text-[#F3F5F8] hover:border-[#3A4358]'
                      : 'bg-emerald-500 text-[#06120D] hover:bg-emerald-400'
                  }`}
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download Desktop Shortcut (.url)</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'android' && (
            <div>
              <p className="text-sm leading-relaxed text-[#B2BAC7]">
                Install ZeroDrop on Android directly from Chrome or Edge without Play Store downloads or manual APK sideloading.
              </p>

              <ol className="mt-4 space-y-2.5 text-sm text-[#9BA3B0]">
                <li className="flex gap-3">
                  <span className="font-mono tabular-nums text-xs font-semibold text-emerald-400 pt-0.5">
                    01.
                  </span>
                  <span>Open ZeroDrop in Google Chrome or Microsoft Edge on your Android phone.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono tabular-nums text-xs font-semibold text-emerald-400 pt-0.5">
                    02.
                  </span>
                  <span>
                    Tap Install App below (when prompted) or open the browser menu (&vellip;) and select <strong>Install app</strong> / <strong>Add to Home screen</strong>.
                  </span>
                </li>
              </ol>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {isInstallable && !isInstalled ? (
                  <button
                    type="button"
                    onClick={handleBrowserInstall}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-[#06120D] transition-colors hover:bg-emerald-400"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Install Android App</span>
                  </button>
                ) : (
                  <a
                    href="/manifest.webmanifest"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#272D3C] bg-[#161A23] px-4 py-2.5 text-sm font-medium text-[#F3F5F8] transition-colors hover:border-[#3A4358]"
                  >
                    <span>View Android App Manifest</span>
                  </a>
                )}
              </div>
            </div>
          )}

          {activeTab === 'ios' && (
            <div>
              <p className="text-sm leading-relaxed text-[#B2BAC7]">
                Add ZeroDrop to your iPhone or iPad Home Screen as a full-screen standalone app via Safari.
              </p>

              <ol className="mt-4 space-y-2.5 text-sm text-[#9BA3B0]">
                <li className="flex gap-3">
                  <span className="font-mono tabular-nums text-xs font-semibold text-emerald-400 pt-0.5">
                    01.
                  </span>
                  <span>Open this website in <strong>Safari</strong> on your iPhone.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono tabular-nums text-xs font-semibold text-emerald-400 pt-0.5">
                    02.
                  </span>
                  <span className="inline-flex flex-wrap items-center gap-1.5">
                    Tap the <strong>Share</strong> icon
                    <Share className="inline h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    in the bottom Safari toolbar.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono tabular-nums text-xs font-semibold text-emerald-400 pt-0.5">
                    03.
                  </span>
                  <span>
                    Scroll down and tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
                  </span>
                </li>
              </ol>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-[#06120D] transition-colors hover:bg-emerald-400"
                >
                  Got It
                </button>
              </div>
            </div>
          )}

          {statusMessage && (
            <p
              role="status"
              className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-emerald-400"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>{statusMessage}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
