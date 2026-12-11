import { describe, expect, it } from 'vitest';
import {
  normalizeShortcut,
  matchesShortcut,
  fixOnInput,
  fixEntireField,
  normalizeTextFixerSettings,
  cleanSitePattern,
  siteMatches,
  isSiteExcluded,
  getSiteOverrides,
} from '../src/fixer.js';
import { DEFAULT_TEXT_FIXER_SETTINGS } from '../src/types.js';

describe('normalizeShortcut', () => {
  it('normalizes case and spacing', () => {
    expect(normalizeShortcut('Ctrl+Shift+F')).toBe('ctrl+shift+f');
    expect(normalizeShortcut(' ctrl + shift + f ')).toBe('ctrl+shift+f');
    expect(normalizeShortcut('Control+Shift+F')).toBe('ctrl+shift+f');
  });

  it('sorts modifiers', () => {
    expect(normalizeShortcut('Shift+Ctrl+F')).toBe('ctrl+shift+f');
    // Order: ctrl, alt, shift, meta
    expect(normalizeShortcut('Alt+Ctrl+Shift+K')).toBe('ctrl+alt+shift+k');
  });
});

describe('matchesShortcut', () => {
  const createEvent = (key: string, ctrl = false, shift = false, alt = false, meta = false): KeyboardEvent =>
    new KeyboardEvent('keydown', { key, ctrlKey: ctrl, shiftKey: shift, altKey: alt, metaKey: meta });

  it('matches exact shortcut', () => {
    const e = createEvent('f', true, true);
    expect(matchesShortcut(e, 'Ctrl+Shift+F')).toBe(true);
  });

  it('matches case-insensitive key', () => {
    const e = createEvent('F', true, true);
    expect(matchesShortcut(e, 'Ctrl+Shift+f')).toBe(true);
  });

  it('requires all modifiers', () => {
    const e = createEvent('f', true, false); // No shift
    expect(matchesShortcut(e, 'Ctrl+Shift+F')).toBe(false);
  });

  it('rejects extra modifiers', () => {
    const e = createEvent('f', true, true, true); // Has alt
    expect(matchesShortcut(e, 'Ctrl+Shift+F')).toBe(false);
  });

  it('matches Alt+Ctrl+Shift', () => {
    const e = createEvent('k', true, true, true);
    expect(matchesShortcut(e, 'Alt+Ctrl+Shift+K')).toBe(true);
  });

  it('matches Meta (Cmd)', () => {
    const e = createEvent('f', false, true, false, true);
    expect(matchesShortcut(e, 'Meta+Shift+F')).toBe(true);
  });
});

describe('fixOnInput', () => {
  const settings = { ...DEFAULT_TEXT_FIXER_SETTINGS, digits: 'persian' as const };

  it('fixes after space', () => {
    const el = document.createElement('input');
    el.type = 'text';
    el.value = 'salam ';
    const r = fixOnInput(el, settings);
    expect(r?.text).toBe('salam ');
    expect(r?.changed).toBe(false); // 'salam' has no fixes
  });

  it('fixes Persian text after space', () => {
    const el = document.createElement('input');
    el.type = 'text';
    el.value = 'سلام ';
    const r = fixOnInput(el, settings);
    // 'سلام' already correct
    expect(r?.changed).toBe(false);
  });

  it('fixes yeh/kaf after space', () => {
    const el = document.createElement('input');
    el.type = 'text';
    el.value = 'كتاب ';
    const r = fixOnInput(el, settings);
    expect(r?.text).toBe('کتاب ');
    expect(r?.changed).toBe(true);
  });

  it('fixes digits after space', () => {
    const el = document.createElement('input');
    el.type = 'text';
    el.value = 'year 2024 ';
    const r = fixOnInput(el, settings);
    expect(r?.text).toBe('year ۲۰۲۴ ');
    expect(r?.changed).toBe(true);
  });

  it('fixes punctuation after space', () => {
    const el = document.createElement('input');
    el.type = 'text';
    el.value = 'why? ';
    const r = fixOnInput(el, settings);
    expect(r?.text).toBe('why؟ ');
    expect(r?.changed).toBe(true);
  });

  it('returns null for skipped elements', () => {
    const el = document.createElement('input');
    el.type = 'password';
    el.value = 'secret ';
    expect(fixOnInput(el, settings)).toBeNull();
  });

  it('handles newlines as separators', () => {
    const el = document.createElement('textarea');
    el.value = 'line1\nكتاب ';
    const r = fixOnInput(el, settings);
    expect(r?.text).toBe('line1\nکتاب ');
  });
});

describe('fixEntireField', () => {
  const settings = { ...DEFAULT_TEXT_FIXER_SETTINGS, digits: 'persian' as const };

  it('fixes entire text', () => {
    const el = document.createElement('input');
    el.type = 'text';
    el.value = 'كتاب، 2024?';
    const r = fixEntireField(el, settings);
    expect(r?.text).toBe('کتاب، ۲۰۲۴؟');
    expect(r?.changed).toBe(true);
  });

  it('returns null for skipped elements', () => {
    const el = document.createElement('input');
    el.type = 'email';
    el.value = 'test@example.com';
    expect(fixEntireField(el, settings)).toBeNull();
  });
});

describe('normalizeTextFixerSettings', () => {
  it('returns defaults for null', () => {
    expect(normalizeTextFixerSettings(null)).toEqual(DEFAULT_TEXT_FIXER_SETTINGS);
  });

  it('merges partial settings', () => {
    const r = normalizeTextFixerSettings({ enabled: false, digits: 'latin' });
    expect(r.enabled).toBe(false);
    expect(r.digits).toBe('latin');
    expect(r.fixYehKaf).toBe(true); // default
  });

  it('validates digits enum', () => {
    const r = normalizeTextFixerSettings({ digits: 'invalid' });
    expect(r.digits).toBe('persian'); // default
  });

  it('validates mode enum', () => {
    const r = normalizeTextFixerSettings({ mode: 'invalid' });
    expect(r.mode).toBe('on-space'); // default
  });

  it('filters excludedSites', () => {
    const r = normalizeTextFixerSettings({ excludedSites: ['example.com', 123, ''] });
    expect(r.excludedSites).toEqual(['example.com']);
  });
});

describe('site matching', () => {
  const settings = { ...DEFAULT_TEXT_FIXER_SETTINGS, excludedSites: ['example.com', '*.test.com', '=exact.example.com'] };

  it('matches domain and subdomains', () => {
    expect(siteMatches('example.com', 'example.com')).toBe(true);
    expect(siteMatches('sub.example.com', 'example.com')).toBe(true);
  });

  it('matches *.pattern for subdomains only', () => {
    expect(siteMatches('test.com', '*.test.com')).toBe(false);
    expect(siteMatches('sub.test.com', '*.test.com')).toBe(true);
    expect(siteMatches('deep.sub.test.com', '*.test.com')).toBe(true);
  });

  it('matches =exact for exact host', () => {
    expect(siteMatches('exact.example.com', '=exact.example.com')).toBe(true);
    expect(siteMatches('sub.exact.example.com', '=exact.example.com')).toBe(false);
  });

  it('isSiteExcluded works', () => {
    expect(isSiteExcluded('example.com', settings)).toBe(true);
    expect(isSiteExcluded('sub.example.com', settings)).toBe(true);
    expect(isSiteExcluded('other.example.com', settings)).toBe(true); // subdomain of example.com
    expect(isSiteExcluded('test.com', settings)).toBe(false);
    expect(isSiteExcluded('sub.test.com', settings)).toBe(true);
    expect(isSiteExcluded('exact.example.com', settings)).toBe(true);
  });

  it('getSiteOverrides returns matching override', () => {
    const s = { ...settings, siteOverrides: { 'example.com': { digits: 'latin' as const } } };
    expect(getSiteOverrides('example.com', s)).toEqual({ digits: 'latin' });
    expect(getSiteOverrides('sub.example.com', s)).toEqual({ digits: 'latin' });
    expect(getSiteOverrides('other.com', s)).toBeNull();
  });
});

describe('cleanSitePattern', () => {
  it('strips scheme and path', () => {
    expect(cleanSitePattern('https://example.com/path')).toBe('example.com');
    expect(cleanSitePattern('http://EXAMPLE.COM:8080/foo')).toBe('example.com');
  });

  it('preserves prefixes', () => {
    expect(cleanSitePattern('*.example.com')).toBe('*.example.com');
    expect(cleanSitePattern('=example.com')).toBe('=example.com');
  });

  it('handles whitespace', () => {
    expect(cleanSitePattern('  example.com  ')).toBe('example.com');
  });
});