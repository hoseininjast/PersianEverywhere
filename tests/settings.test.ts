import { describe, expect, it } from 'vitest';
import { cleanSitePattern, DEFAULT_SETTINGS, isSiteExcluded, normalizeSettings, siteMatches } from '../src/core/settings';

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
  it('isSiteExcluded uses the list', () => {
    expect(isSiteExcluded('mail.google.com', { ...DEFAULT_SETTINGS, excludedSites: ['google.com'] })).toBe(true);
    expect(isSiteExcluded('example.org', { ...DEFAULT_SETTINGS, excludedSites: ['google.com'] })).toBe(false);
  });
});

describe('normalizeSettings', () => {
  it('fills defaults and drops bad values', () => {
    expect(normalizeSettings(undefined)).toEqual(DEFAULT_SETTINGS);
    const s = normalizeSettings({ digits: 'klingon', enabled: 'yes', pattern: '  ', excludedSites: ['a.com', 3], extra: 1 });
    expect(s.digits).toBe('persian');
    expect(s.enabled).toBe(true);
    expect(s.pattern).toBe(DEFAULT_SETTINGS.pattern);
    expect(s.excludedSites).toEqual(['a.com']);
    expect('extra' in s).toBe(false);
  });
});
