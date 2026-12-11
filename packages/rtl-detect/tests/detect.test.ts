import { describe, expect, it } from 'vitest';
import {
  containsRtl,
  rtlRatio,
  isPredominantlyRtl,
  hasExplicitDir,
  hasExplicitDirInAncestors,
  shouldSkipElement,
  normalizeRtlDetectSettings,
  cleanSitePattern,
  siteMatches,
  isSiteExcluded,
  getSiteOverrides,
  DEFAULT_RTL_DETECT_SETTINGS,
} from '../src/detect.js';

describe('containsRtl', () => {
  it('detects Persian characters', () => {
    expect(containsRtl('سلام')).toBe(true);
    expect(containsRtl('سلام دنیا')).toBe(true);
  });

  it('detects Arabic characters', () => {
    expect(containsRtl('مرحبا')).toBe(true);
  });

  it('detects mixed text', () => {
    expect(containsRtl('Hello سلام')).toBe(true);
  });

  it('returns false for Latin only', () => {
    expect(containsRtl('Hello world')).toBe(false);
    expect(containsRtl('12345')).toBe(false);
    expect(containsRtl('')).toBe(false);
  });

  it('detects Persian punctuation', () => {
    expect(containsRtl('؟')).toBe(true);
    expect(containsRtl('،')).toBe(true);
  });
});

describe('rtlRatio', () => {
  it('returns 1 for all RTL', () => {
    expect(rtlRatio('سلام')).toBe(1);
  });

  it('returns 0 for no RTL', () => {
    expect(rtlRatio('Hello')).toBe(0);
  });

  it('returns ratio for mixed', () => {
    // 'سلام' = 4 Persian chars, 'world' = 5 Latin chars, total 9 non-space
    expect(rtlRatio('سلام world')).toBeCloseTo(4 / 9, 1);
  });

  it('ignores whitespace', () => {
    expect(rtlRatio(' س ل ا م ')).toBe(1);
  });

  it('handles empty string', () => {
    expect(rtlRatio('')).toBe(0);
  });
});

describe('isPredominantlyRtl', () => {
  it('true for mostly RTL', () => {
    expect(isPredominantlyRtl('سلام دنیا')).toBe(true);
  });

  it('false for mostly LTR', () => {
    expect(isPredominantlyRtl('Hello world سلام')).toBe(false);
  });

  it('uses custom threshold', () => {
    expect(isPredominantlyRtl('Hello سلام', 0.2)).toBe(true); // 5/11 ≈ 0.45 > 0.2
    expect(isPredominantlyRtl('Hello سلام', 0.5)).toBe(false);
  });
});

describe('hasExplicitDir', () => {
  it('detects dir=rtl', () => {
    const el = document.createElement('div');
    el.dir = 'rtl';
    expect(hasExplicitDir(el)).toBe(true);
  });

  it('detects dir=ltr', () => {
    const el = document.createElement('div');
    el.dir = 'ltr';
    expect(hasExplicitDir(el)).toBe(true);
  });

  it('false for dir=auto', () => {
    const el = document.createElement('div');
    el.dir = 'auto';
    expect(hasExplicitDir(el)).toBe(false);
  });

  it('false for no dir attribute', () => {
    const el = document.createElement('div');
    expect(hasExplicitDir(el)).toBe(false);
  });
});

describe('hasExplicitDirInAncestors', () => {
  it('detects parent dir', () => {
    const parent = document.createElement('div');
    parent.dir = 'rtl';
    const child = document.createElement('span');
    parent.appendChild(child);
    expect(hasExplicitDirInAncestors(child)).toBe(true);
  });

  it('false when no ancestor has dir', () => {
    const parent = document.createElement('div');
    const child = document.createElement('span');
    parent.appendChild(child);
    expect(hasExplicitDirInAncestors(child)).toBe(false);
  });
});

describe('shouldSkipElement', () => {
  it('skips code', () => {
    const el = document.createElement('code');
    expect(shouldSkipElement(el)).toBe(true);
  });

  it('skips pre', () => {
    const el = document.createElement('pre');
    expect(shouldSkipElement(el)).toBe(true);
  });

  it('skips textarea', () => {
    const el = document.createElement('textarea');
    expect(shouldSkipElement(el)).toBe(true);
  });

  it('skips input', () => {
    const el = document.createElement('input');
    expect(shouldSkipElement(el)).toBe(true);
  });

  it('skips CodeMirror', () => {
    const el = document.createElement('div');
    el.classList.add('CodeMirror');
    expect(shouldSkipElement(el)).toBe(true);
  });

  it('skips monaco-editor', () => {
    const el = document.createElement('div');
    el.classList.add('monaco-editor');
    expect(shouldSkipElement(el)).toBe(true);
  });

  it('skips ace_editor', () => {
    const el = document.createElement('div');
    el.classList.add('ace_editor');
    expect(shouldSkipElement(el)).toBe(true);
  });

  it('skips cm-editor', () => {
    const el = document.createElement('div');
    el.classList.add('cm-editor');
    expect(shouldSkipElement(el)).toBe(true);
  });

  it('skips data-rtl-detect-off', () => {
    const el = document.createElement('div');
    el.setAttribute('data-rtl-detect-off', '');
    expect(shouldSkipElement(el)).toBe(true);
  });

  it('does not skip regular div', () => {
    const el = document.createElement('div');
    expect(shouldSkipElement(el)).toBe(false);
  });

  it('does not skip p', () => {
    const el = document.createElement('p');
    expect(shouldSkipElement(el)).toBe(false);
  });
});

describe('normalizeRtlDetectSettings', () => {
  it('returns defaults for null', () => {
    const r = normalizeRtlDetectSettings(null);
    expect(r).toEqual(DEFAULT_RTL_DETECT_SETTINGS);
  });

  it('merges partial settings', () => {
    const r = normalizeRtlDetectSettings({ enabled: false, applyFont: false });
    expect(r.enabled).toBe(false);
    expect(r.applyFont).toBe(false);
    expect(r.applyDirection).toBe(true); // default
  });

  it('filters excludedSites', () => {
    const r = normalizeRtlDetectSettings({ excludedSites: ['example.com', '', 123] });
    expect(r.excludedSites).toEqual(['example.com']);
  });
});

describe('site matching', () => {
  const settings = { ...DEFAULT_RTL_DETECT_SETTINGS, excludedSites: ['example.com', '*.test.com', '=exact.example.com'] };

  it('matches domain and subdomains', () => {
    expect(siteMatches('example.com', 'example.com')).toBe(true);
    expect(siteMatches('sub.example.com', 'example.com')).toBe(true);
  });

  it('matches *.pattern for subdomains only', () => {
    expect(siteMatches('test.com', '*.test.com')).toBe(false);
    expect(siteMatches('sub.test.com', '*.test.com')).toBe(true);
  });

  it('matches =exact for exact host', () => {
    expect(siteMatches('exact.example.com', '=exact.example.com')).toBe(true);
    expect(siteMatches('sub.exact.example.com', '=exact.example.com')).toBe(false);
  });

  it('isSiteExcluded works', () => {
    expect(isSiteExcluded('example.com', settings)).toBe(true);
    expect(isSiteExcluded('sub.example.com', settings)).toBe(true);
    expect(isSiteExcluded('other.example.com', settings)).toBe(true);
    expect(isSiteExcluded('test.com', settings)).toBe(false);
    expect(isSiteExcluded('sub.test.com', settings)).toBe(true);
    expect(isSiteExcluded('exact.example.com', settings)).toBe(true);
  });

  it('getSiteOverrides returns matching override', () => {
    const s = { ...settings, siteOverrides: { 'example.com': { applyFont: false } } };
    expect(getSiteOverrides('example.com', s)).toEqual({ applyFont: false });
    expect(getSiteOverrides('sub.example.com', s)).toEqual({ applyFont: false });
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
});