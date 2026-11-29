export type AppPlatformTarget = 'windows' | 'android' | 'ios';

export function detectClientOS(userAgent: string): AppPlatformTarget {
  const ua = userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  if (/android/.test(ua)) return 'android';
  return 'windows';
}

export function buildWindowsShortcutContent(appUrl: string): string {
  let safeUrl = 'https://zerodrop.app/';
  try {
    const parsed = new URL(appUrl);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      safeUrl = parsed.toString();
    }
  } catch {
    safeUrl = 'https://zerodrop.app/';
  }

  return `[InternetShortcut]\r\nURL=${safeUrl}\r\n`;
}
