import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  isModuleExcluded,
  normalizeSettings,
  activeModules,
  MODULE_IDS,
} from '../src/shared/settings';
import { cleanSitePattern, siteMatches } from '@persian-everywhere/jalali-dates';

describe('site patterns', () => {
  it('cleans user input', () => {
    expect(cleanSitePattern(' https://WWW.Example.com:8080/path?q ')).toBe('www.example.com');
    expect(cleanSitePattern('*.example.com')).toBe('*.example.com');
    expect(cleanSitePattern('=mail.google.com/')).toBe('=mail.google.com');
    expect(cleanSitePattern('   ')).toBe('');
  });
  it('matches domains and subdomains', () => {
    expect(siteMatches('github.com', 'github.com')).toBe(true);
    expect(siteMatches('gist.github.com', 'github.com')).toBe(true);
    expect(siteMatches('notgithub.com', 'github.com')).toBe(false);
    expect(siteMatches('github.com', '*.github.com')).toBe(false);
    expect(siteMatches('gist.github.com', '*.github.com')).toBe(true);
    expect(siteMatches('gist.github.com', '=github.com')).toBe(false);
    expect(siteMatches('github.com', '=github.com')).toBe(true);
  });
});

describe('normalizeSettings', () => {
  it('fills defaults and drops bad values', () => {
    const s = normalizeSettings(undefined);
    expect(s.jalaliDates).toEqual(DEFAULT_SETTINGS.jalaliDates);
    expect(s.textFixer).toEqual(DEFAULT_SETTINGS.textFixer);
    expect(s.rtlDetect).toEqual(DEFAULT_SETTINGS.rtlDetect);

    const merged = normalizeSettings({
      jalaliDates: { digits: 'klingon', enabled: 'yes', pattern: '  ', excludedSites: ['a.com', 3], extra: 1 },
    });
    expect(merged.jalaliDates.digits).toBe('persian');
    expect(merged.jalaliDates.enabled).toBe(true);
    expect(merged.jalaliDates.pattern).toBe(DEFAULT_SETTINGS.jalaliDates.pattern);
    expect(merged.jalaliDates.excludedSites).toEqual(['a.com']);
    expect('extra' in merged.jalaliDates).toBe(false);
  });

  it('migrates the legacy flat settings object into jalaliDates', () => {
    const legacy = { enabled: false, pattern: 'yyyy/MM/dd', digits: 'latin', excludedSites: ['old.example'] };
    const s = normalizeSettings(legacy);
    expect(s.jalaliDates.enabled).toBe(false);
    expect(s.jalaliDates.pattern).toBe('yyyy/MM/dd');
    expect(s.jalaliDates.digits).toBe('latin');
    expect(s.jalaliDates.excludedSites).toEqual(['old.example']);
    expect(s.textFixer).toEqual(DEFAULT_SETTINGS.textFixer);
    expect(s.rtlDetect).toEqual(DEFAULT_SETTINGS.rtlDetect);
  });
});

describe('module helpers', () => {
  it('isModuleExcluded uses the module list', () => {
    const s = normalizeSettings({
      jalaliDates: { excludedSites: ['google.com'] },
      textFixer: { excludedSites: ['docs.google.com'] },
      rtlDetect: { excludedSites: [] },
    });
    expect(isModuleExcluded('mail.google.com', 'jalaliDates', s)).toBe(true);
    expect(isModuleExcluded('mail.google.com', 'textFixer', s)).toBe(false);
    expect(isModuleExcluded('example.org', 'jalaliDates', s)).toBe(false);
  });

  it('activeModules skips disabled and excluded modules', () => {
    const s = normalizeSettings({
      jalaliDates: { enabled: true, excludedSites: ['a.com'] },
      textFixer: { enabled: false, excludedSites: [] },
      rtlDetect: { enabled: true, excludedSites: [] },
    });
    expect(activeModules('a.com', s)).toEqual(['rtlDetect']);
    expect(activeModules('b.com', s)).toEqual(['jalaliDates', 'rtlDetect']);
    expect(MODULE_IDS).toHaveLength(3);
  });
});
