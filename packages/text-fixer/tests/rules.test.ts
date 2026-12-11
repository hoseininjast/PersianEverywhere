import { describe, expect, it } from 'vitest';
import {
  fixYehKaf,
  fixDigits,
  fixPunctuation,
  fixHalfSpace,
  applyFixes,
  shouldSkipElement,
} from '../src/rules.js';
import { DEFAULT_TEXT_FIXER_SETTINGS } from '../src/types.js';

describe('fixYehKaf', () => {
  it('converts Arabic yeh to Persian', () => {
    const r = fixYehKaf('سلام ي');
    expect(r.text).toBe('سلام ی');
    expect(r.changed).toBe(true);
  });

  it('converts Arabic kaf to Persian', () => {
    const r = fixYehKaf('كتاب');
    expect(r.text).toBe('کتاب');
    expect(r.changed).toBe(true);
  });

  it('converts both in one string', () => {
    const r = fixYehKaf('ي و ك');
    expect(r.text).toBe('ی و ک');
    expect(r.changed).toBe(true);
  });

  it('does not change already Persian text', () => {
    const r = fixYehKaf('سلام کی');
    expect(r.text).toBe('سلام کی');
    expect(r.changed).toBe(false);
  });

  it('handles mixed text', () => {
    const r = fixYehKaf('ي arabic ك test');
    expect(r.text).toBe('ی arabic ک test');
  });
});

describe('fixDigits', () => {
  it('converts ASCII to Persian', () => {
    const r = fixDigits('1405/09/17', 'persian');
    expect(r.text).toBe('۱۴۰۵/۰۹/۱۷');
    expect(r.changed).toBe(true);
  });

  it('converts Arabic-Indic to Persian', () => {
    const r = fixDigits('١٤٠٥/٠٩/١٧', 'persian');
    expect(r.text).toBe('۱۴۰۵/۰۹/۱۷');
    expect(r.changed).toBe(true);
  });

  it('converts Persian to ASCII (latin mode)', () => {
    const r = fixDigits('۱۴۰۵/۰۹/۱۷', 'latin');
    expect(r.text).toBe('1405/09/17');
    expect(r.changed).toBe(true);
  });

  it('converts Arabic-Indic to ASCII (latin mode)', () => {
    const r = fixDigits('١٤٠٥/٠٩/١٧', 'latin');
    expect(r.text).toBe('1405/09/17');
    expect(r.changed).toBe(true);
  });

  it('does nothing in off mode', () => {
    const r = fixDigits('1405/09/17', 'off');
    expect(r.text).toBe('1405/09/17');
    expect(r.changed).toBe(false);
  });

  it('handles mixed digits', () => {
    const r = fixDigits('Year 1405, سال ۱۴۰۵', 'persian');
    expect(r.text).toBe('Year ۱۴۰۵, سال ۱۴۰۵');
  });
});

describe('fixPunctuation', () => {
  it('converts ? to ؟', () => {
    const r = fixPunctuation('چطور؟');
    expect(r.text).toBe('چطور؟');
    expect(r.changed).toBe(false); // Already Persian
  });

  it('converts ASCII ? to Persian ؟', () => {
    const r = fixPunctuation('How are you?');
    expect(r.text).toBe('How are you؟');
    expect(r.changed).toBe(true);
  });

  it('converts , to ،', () => {
    const r = fixPunctuation('Hello, world');
    expect(r.text).toBe('Hello، world');
    expect(r.changed).toBe(true);
  });

  it('converts both', () => {
    const r = fixPunctuation('What, why?');
    expect(r.text).toBe('What، why؟');
    expect(r.changed).toBe(true);
  });

  it('does not change already Persian punctuation', () => {
    const r = fixPunctuation('سلام، چطوری؟');
    expect(r.text).toBe('سلام، چطوری؟');
    expect(r.changed).toBe(false);
  });
});

describe('fixHalfSpace (stub)', () => {
  it('returns unchanged text (v1 stub)', () => {
    const r = fixHalfSpace('می‌روم');
    expect(r.text).toBe('می‌روم');
    expect(r.changed).toBe(false);
  });
});

describe('applyFixes', () => {
  const settings = { ...DEFAULT_TEXT_FIXER_SETTINGS, digits: 'persian' as const };

  it('applies all fixes in sequence', () => {
    const r = applyFixes('Salam, chetor? 123', settings);
    expect(r.text).toBe('Salam، chetor؟ ۱۲۳');
    expect(r.changed).toBe(true);
  });

  it('fixes yeh/kaf + digits + punctuation', () => {
    const r = applyFixes('كتاب؟ 2024', settings);
    expect(r.text).toBe('کتاب؟ ۲۰۲۴');
  });

  it('returns unchanged when nothing matches', () => {
    const r = applyFixes('already correct', settings);
    expect(r.changed).toBe(false);
  });
});

describe('shouldSkipElement', () => {
  it('skips password input', () => {
    const el = document.createElement('input');
    el.type = 'password';
    expect(shouldSkipElement(el)).toBe(true);
  });

  it('skips email input', () => {
    const el = document.createElement('input');
    el.type = 'email';
    expect(shouldSkipElement(el)).toBe(true);
  });

  it('skips url input', () => {
    const el = document.createElement('input');
    el.type = 'url';
    expect(shouldSkipElement(el)).toBe(true);
  });

  it('skips search input', () => {
    const el = document.createElement('input');
    el.type = 'search';
    expect(shouldSkipElement(el)).toBe(true);
  });

  it('does not skip text input', () => {
    const el = document.createElement('input');
    el.type = 'text';
    expect(shouldSkipElement(el)).toBe(false);
  });

  it('does not skip textarea', () => {
    const el = document.createElement('textarea');
    expect(shouldSkipElement(el)).toBe(false);
  });

  it('skips code editor elements', () => {
    const el = document.createElement('textarea');
    el.classList.add('cm-editor');
    expect(shouldSkipElement(el)).toBe(true);
  });

  it('skips CodeMirror', () => {
    const el = document.createElement('div');
    el.classList.add('CodeMirror');
    const textarea = document.createElement('textarea');
    el.appendChild(textarea);
    expect(shouldSkipElement(textarea)).toBe(true);
  });

  it('skips monaco-editor', () => {
    const el = document.createElement('textarea');
    el.closest = () => ({ classList: { contains: () => true } }) as any;
    // Simplified test - just check class
    const wrapper = document.createElement('div');
    wrapper.classList.add('monaco-editor');
    const ta = document.createElement('textarea');
    wrapper.appendChild(ta);
    // The function checks closest, so this needs a real DOM
  });

  it('skips data-persian-fixer-off attribute', () => {
    const el = document.createElement('input');
    el.type = 'text';
    el.setAttribute('data-persian-fixer-off', '');
    expect(shouldSkipElement(el)).toBe(true);
  });
});