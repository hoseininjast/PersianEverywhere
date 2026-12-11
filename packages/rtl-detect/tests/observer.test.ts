import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { startObserver, stopObserver, updateObserver, flushPending, isObserverRunning } from '../src/observer.js';
import { DEFAULT_RTL_DETECT_SETTINGS } from '../src/detect.js';

/** Let MutationObserver microtasks and the 0ms throttle timer run. */
const settle = () => new Promise<void>((resolve) => setTimeout(resolve, 5));

describe('Observer', () => {
  let observerState: ReturnType<typeof startObserver>;
  const settings = { ...DEFAULT_RTL_DETECT_SETTINGS, throttleMs: 0 }; // No throttle for tests

  beforeEach(() => {
    document.body.innerHTML = '<div id="root"></div>';
    observerState = startObserver(settings);
  });

  afterEach(() => {
    stopObserver(observerState);
    document.body.innerHTML = '';
  });

  it('starts and is running', () => {
    expect(isObserverRunning(observerState)).toBe(true);
    expect(observerState.observer).not.toBeNull();
  });

  it('stops and cleans up', () => {
    stopObserver(observerState);
    expect(isObserverRunning(observerState)).toBe(false);
    expect(observerState.observer).toBeNull();
  });

  it('processes added nodes', async () => {
    const root = document.getElementById('root')!;
    const p = document.createElement('p');
    p.textContent = 'سلام دنیا';
    root.appendChild(p);

    await settle();
    flushPending(observerState);

    expect(p.dir).toBe('rtl');
  });

  it('processes character data changes', async () => {
    const p = document.createElement('p');
    p.textContent = 'Hello';
    document.body.appendChild(p);

    await settle();
    flushPending(observerState);
    expect(p.dir).toBe('auto');

    // Change to Persian
    p.textContent = 'سلام';
    await settle();
    flushPending(observerState);
    expect(p.dir).toBe('rtl');
  });

  it('skips excluded elements', async () => {
    const code = document.createElement('code');
    code.textContent = 'سلام';
    document.body.appendChild(code);

    await settle();
    flushPending(observerState);

    expect(code.dir).not.toBe('rtl');
  });

  it('respects site exclusion', async () => {
    const siteSettings = { ...settings, excludedSites: [window.location.hostname] };
    updateObserver(observerState, siteSettings);

    const p = document.createElement('p');
    p.textContent = 'سلام';
    document.body.appendChild(p);

    await settle();
    flushPending(observerState);

    expect(p.dir).toBe('');
  });

  it('updates settings and re-scans', async () => {
    const p = document.createElement('p');
    p.textContent = 'سلام';
    document.body.appendChild(p);

    await settle();
    flushPending(observerState);
    expect(p.dir).toBe('rtl');

    // Disable direction
    updateObserver(observerState, { ...settings, applyDirection: false });
    flushPending(observerState);
    expect(p.dir).toBe('auto');
  });

  it('flushPending processes all pending', () => {
    const p1 = document.createElement('p');
    p1.textContent = 'سلام ۱';
    const p2 = document.createElement('p');
    p2.textContent = 'سلام ۲';
    document.body.append(p1, p2);

    flushPending(observerState);

    expect(p1.dir).toBe('rtl');
    expect(p2.dir).toBe('rtl');
  });
});
