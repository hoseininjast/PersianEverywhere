// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { PageConverter } from '../src/content/page-converter';
import { DEFAULT_JALALI_DATES_SETTINGS, type JalaliDatesSettings } from '@persian-everywhere/jalali-dates';

const settings: JalaliDatesSettings = { ...DEFAULT_JALALI_DATES_SETTINGS, digits: 'latin', monthNames: 'finglish', tooltip: false };
let pc: PageConverter | null = null;

function setup(html: string, s: JalaliDatesSettings = settings) {
  document.documentElement.lang = 'en';
  document.body.innerHTML = html;
  pc = new PageConverter(document, { settings: s });
  pc.start();
  pc.flushAll();
  return pc;
}

const mutationsDelivered = () => new Promise((r) => setTimeout(r, 0));
const text = (sel: string) => document.querySelector(sel)!.textContent;

afterEach(() => {
  pc?.stop();
  pc = null;
});

describe('PageConverter', () => {
  it('converts dates in ordinary text', () => {
    setup('<p id="a">Posted Dec 8, 2026 by <b id="b">2026-12-09</b></p>');
    expect(text('#a')).toBe('Posted 17 Azar 1405 by 18 Azar 1405');
  });

  it('skips inputs, textareas, code, pre and contenteditable', () => {
    setup(`
      <input id="i" value="2026-12-08">
      <textarea id="t">2026-12-08</textarea>
      <code id="c">2026-12-08</code>
      <pre id="p">2026-12-08</pre>
      <div id="e" contenteditable="true"><span>2026-12-08</span></div>
      <div id="o" data-shamsi-dator="off">2026-12-08</div>
      <p id="ok">2026-12-08</p>`);
    expect((document.querySelector('#i') as HTMLInputElement).value).toBe('2026-12-08');
    expect(text('#t')).toBe('2026-12-08');
    expect(text('#c')).toBe('2026-12-08');
    expect(text('#p')).toBe('2026-12-08');
    expect(text('#e')).toBe('2026-12-08');
    expect(text('#o')).toBe('2026-12-08');
    expect(text('#ok')).toBe('17 Azar 1405');
  });

  it('keeps relative phrases', () => {
    setup('<p id="a">3 days ago</p>');
    expect(text('#a')).toBe('3 days ago');
  });

  it('converts nodes added later and text changed later', async () => {
    setup('<div id="root"></div>');
    const root = document.querySelector('#root')!;
    const p = document.createElement('p');
    p.textContent = 'Due 12/25/2026';
    root.append(p);
    await mutationsDelivered();
    pc!.flushAll();
    expect(p.textContent).toBe('Due 4 Dey 1405');

    // A framework rewrites the same text node.
    (p.firstChild as Text).data = 'Due 2026-12-08';
    await mutationsDelivered();
    pc!.flushAll();
    expect(p.textContent).toBe('Due 17 Azar 1405');
  });

  it('does not touch dynamically added nodes inside skipped areas', async () => {
    setup('<pre id="p"></pre>');
    document.querySelector('#p')!.append(document.createTextNode('2026-12-08'));
    await mutationsDelivered();
    pc!.flushAll();
    expect(text('#p')).toBe('2026-12-08');
  });

  it('restores the original text when stopped', () => {
    setup('<p id="a">Dec 8, 2026</p>');
    expect(text('#a')).toBe('17 Azar 1405');
    pc!.stop();
    expect(text('#a')).toBe('Dec 8, 2026');
  });

  it('re-renders when settings change', () => {
    setup('<p id="a">Dec 8, 2026</p>');
    pc!.update({ ...settings, pattern: 'yyyy/MM/dd' });
    pc!.flushAll();
    expect(text('#a')).toBe('1405/09/17');
  });

  it('uses the datetime attribute for yearless text', () => {
    setup('<time id="t" datetime="2026-12-08">Dec 8</time> <relative-time id="r" datetime="2026-12-08">on Dec 8</relative-time>');
    expect(text('#t')).toBe('17 Azar 1405');
    expect(text('#r')).toBe('on 17 Azar 1405');
  });

  it('leaves relative datetime elements alone', () => {
    setup('<relative-time id="r" datetime="2026-12-05T10:00:00Z">3 days ago</relative-time>');
    expect(text('#r')).toBe('3 days ago');
  });

  it('handles open shadow roots of datetime elements', () => {
    document.body.innerHTML = '<relative-time id="r" datetime="2026-12-08"></relative-time>';
    const el = document.querySelector('#r')!;
    el.attachShadow({ mode: 'open' }).textContent = 'Dec 8';
    pc = new PageConverter(document, { settings });
    pc.start();
    pc.flushAll();
    expect(el.shadowRoot!.textContent).toBe('17 Azar 1405');
  });

  it('uses Persian digits and isolates RTL text by default', () => {
    setup('<p id="a">2026-12-08</p>', { ...DEFAULT_JALALI_DATES_SETTINGS, tooltip: false });
    expect(text('#a')).toBe('⁧۱۷ آذر ۱۴۰۵⁩');
  });

  it('processes large pages in slices', async () => {
    const rows = Array.from({ length: 1000 }, (_, i) => `<li>Item ${i} on 2026-12-08</li>`).join('');
    document.body.innerHTML = `<ul>${rows}</ul>`;
    pc = new PageConverter(document, { settings });
    pc.start(); // Only the first time slice runs synchronously.
    pc.flushAll();
    expect(pc.convertedCount).toBe(1000);
    expect(document.querySelector('li')!.textContent).toBe('Item 0 on 17 Azar 1405');
    // (jsdom keeps live Ranges in a slow way, so this stays modest; real pages
    // are measured with the demo.)
  }, 20_000);
});
