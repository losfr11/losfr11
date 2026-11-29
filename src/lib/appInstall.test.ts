import test from 'node:test';
import assert from 'node:assert/strict';
import {buildWindowsShortcutContent, detectClientOS} from './appInstall';

test('detectClientOS identifies Windows, Android, and iPhone user agents', () => {
  assert.equal(
    detectClientOS('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'),
    'windows',
  );
  assert.equal(
    detectClientOS('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36'),
    'android',
  );
  assert.equal(
    detectClientOS('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15'),
    'ios',
  );
});

test('buildWindowsShortcutContent outputs valid .url content for safe URLs only', () => {
  const valid = buildWindowsShortcutContent('https://example.com/deals');
  assert.equal(valid, '[InternetShortcut]\r\nURL=https://example.com/deals\r\n');

  const blocked = buildWindowsShortcutContent('javascript:alert(1)');
  assert.equal(blocked, '[InternetShortcut]\r\nURL=https://zerodrop.app/\r\n');
});
