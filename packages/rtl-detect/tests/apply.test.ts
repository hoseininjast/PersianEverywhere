import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { applyDirection, applyFont, applyRtl, resetRtl, injectFontCss } from '../src/apply.js';
import { DEFAULT_RTL_DETECT_SETTINGS } from '../src/detect.js';

describe('applyDirection', () => {
  let el: HTMLElement;
  const settings = { ...DEFAULT_RTL_DETECT_SETTINGS, applyDirection: true };

  beforeEach(() => {
    el = document.createElement('div');
    document.body.appendChild(el);
  });

  afterEach(() => {
    el.remove();
  });

  it('applies dir=rtl for Persian text', () => {
    el.textContent = 'سلام دنیا';
    applyDirection(el, settings);
    expect(el.dir).toBe('rtl');
  });

  it('does not apply for English text', () => {
    el.textContent = 'Hello world';
    applyDirection(el, settings);
    expect(el.dir).toBe('auto');
  });

  it('does not override explicit dir=ltr', () => {
    el.textContent = 'سلام';
    el.dir = 'ltr';
    applyDirection(el, settings);
    expect(el.dir).toBe('ltr');
  });

  it('does not override explicit dir=rtl', () => {
    el.textContent = 'Hello';
    el.dir = 'rtl';
    applyDirection(el, settings);
    expect(el.dir).toBe('rtl');
  });

  it('respects minTextLength', () => {
    const s = { ...settings, minTextLength: 10 };
    el.textContent = 'سلام'; // 4 chars
    applyDirection(el, s);
    expect(el.dir).toBe('auto');
  });

  it('skips code elements', () => {
    const code = document.createElement('code');
    code.textContent = 'سلام';
    document.body.appendChild(code);
    applyDirection(code, settings);
    expect(code.dir).toBe('auto');
    code.remove();
  });

  it('resets previously applied direction', () => {
    el.textContent = 'سلام';
    applyDirection(el, settings);
    expect(el.dir).toBe('rtl');

    el.textContent = 'Hello';
    applyDirection(el, settings);
    expect(el.dir).toBe('auto');
  });
});

describe('applyFont', () => {
  let el: HTMLElement;
  const settings = { ...DEFAULT_RTL_DETECT_SETTINGS, applyFont: true, fontFamily: 'Vazirmatn' };

  beforeEach(() => {
    el = document.createElement('div');
    document.body.appendChild(el);
  });

  afterEach(() => {
    el.remove();
  });

  it('applies font for Persian text', () => {
    el.textContent = 'سلام';
    applyFont(el, settings);
    expect(el.style.fontFamily).toContain('Vazirmatn');
    expect(el.dataset.rtlDetectFontApplied).toBe('true');
  });

  it('does not apply for English text', () => {
    el.textContent = 'Hello';
    applyFont(el, settings);
    expect(el.style.fontFamily).not.toContain('Vazirmatn');
    expect(el.dataset.rtlDetectFontApplied).toBeUndefined();
  });

  it('respects minTextLength', () => {
    const s = { ...settings, minTextLength: 10 };
    el.textContent = 'سلام';
    applyFont(el, s);
    expect(el.style.fontFamily).not.toContain('Vazirmatn');
  });

  it('removes font when text changes to English', () => {
    el.textContent = 'سلام';
    applyFont(el, settings);
    expect(el.style.fontFamily).toContain('Vazirmatn');

    el.textContent = 'Hello';
    applyFont(el, settings);
    expect(el.style.fontFamily).not.toContain('Vazirmatn');
  });

  it('skips code elements', () => {
    const code = document.createElement('code');
    code.textContent = 'سلام';
    document.body.appendChild(code);
    applyFont(code, settings);
    expect(code.style.fontFamily).not.toContain('Vazirmatn');
    code.remove();
  });
});

describe('applyRtl', () => {
  let el: HTMLElement;
  const settings = { ...DEFAULT_RTL_DETECT_SETTINGS, applyDirection: true, applyFont: true };

  beforeEach(() => {
    el = document.createElement('div');
    document.body.appendChild(el);
  });

  afterEach(() => {
    el.remove();
  });

  it('applies both direction and font for Persian', () => {
    el.textContent = 'سلام دنیا';
    const info = applyRtl(el, settings);
    expect(info.isRtl).toBe(true);
    expect(el.dir).toBe('rtl');
    expect(el.style.fontFamily).toContain('Vazirmatn');
  });

  it('does not apply for English', () => {
    el.textContent = 'Hello world';
    const info = applyRtl(el, settings);
    expect(info.isRtl).toBe(false);
    expect(el.dir).toBe('auto');
  });

  it('reports hasExplicitDir', () => {
    el.textContent = 'سلام';
    el.dir = 'ltr';
    const info = applyRtl(el, settings);
    expect(info.hasExplicitDir).toBe(true);
  });
});

describe('resetRtl', () => {
  it('removes applied direction', () => {
    const el = document.createElement('div');
    el.dir = 'rtl';
    el.dataset.rtlDetectApplied = 'true';
    document.body.appendChild(el);

    resetRtl(el);
    expect(el.dir).toBe('auto');
    expect(el.dataset.rtlDetectApplied).toBeUndefined();

    el.remove();
  });

  it('removes applied font', () => {
    const el = document.createElement('div');
    el.dataset.rtlDetectFontApplied = 'true';
    document.body.appendChild(el);

    resetRtl(el);
    expect(el.dataset.rtlDetectFontApplied).toBeUndefined();

    el.remove();
  });
});

describe('injectFontCss', () => {
  it('injects style element', () => {
    const style = injectFontCss(document, 'test-base64');
    expect(style).not.toBeNull();
    expect(style!.textContent).toContain('test-base64');
    expect(style!.getAttribute('data-rtl-detect-font')).toBe('true');
    style!.remove();
  });

  it('returns null if already injected', () => {
    injectFontCss(document, 'test-base64');
    const style = injectFontCss(document, 'test-base64');
    expect(style).toBeNull();
    document.querySelector('style[data-rtl-detect-font]')?.remove();
  });

  it('works in shadow root', () => {
    const host = document.createElement('div');
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.appendChild(document.createElement('style')); // Create a head-like element
    const style = injectFontCss(shadow, 'test-base64');
    expect(style).not.toBeNull();
    style!.remove();
  });
});