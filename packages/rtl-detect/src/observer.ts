/** RTL Detect - MutationObserver with Throttling */

import type { RtlDetectSettings } from './types.js';
import { applyRtl, resetRtl } from './apply.js';
import { isSiteExcluded, getSiteOverrides, normalizeRtlDetectSettings } from './detect.js';

/** Observer state. */
interface ObserverState {
  observer: MutationObserver | null;
  pending: Set<Node>;
  timer: ReturnType<typeof setTimeout> | null;
  running: boolean;
  settings: RtlDetectSettings;
}

/** Create a new observer state. */
function createObserverState(settings: RtlDetectSettings): ObserverState {
  return {
    observer: null,
    pending: new Set(),
    timer: null,
    running: false,
    settings: normalizeRtlDetectSettings(settings),
  };
}

/** Effective settings for the current hostname (applying per-site overrides). */
function effectiveSettings(settings: RtlDetectSettings): RtlDetectSettings {
  if (typeof window === 'undefined') return settings;
  const overrides = getSiteOverrides(window.location.hostname, settings);
  return overrides ? { ...settings, ...overrides } : settings;
}

/** Process a single element. */
function processElement(el: Element, settings: RtlDetectSettings): void {
  if (!(el instanceof HTMLElement)) return;
  applyRtl(el, settings);
}

/** Walk an element's subtree and process matching elements. */
function processSubtree(root: Element, settings: RtlDetectSettings): void {
  processElement(root, settings);

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    processElement(node as Element, settings);
  }
}

/** Process all pending nodes. */
function processPending(state: ObserverState): void {
  const { pending, settings } = state;
  const deadline = performance.now() + 10; // 10ms budget per slice

  for (const node of pending) {
    pending.delete(node);

    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      const siteSettings = effectiveSettings(settings);

      // Site excluded: leave untouched
      if (typeof window !== 'undefined' && isSiteExcluded(window.location.hostname, siteSettings)) {
        continue;
      }

      if (el === document.body) {
        processSubtree(el, siteSettings);
      } else {
        processElement(el, siteSettings);
      }
    }

    if (performance.now() > deadline) break;
  }
}

/** Flush all pending nodes (for testing). */
export function flushPending(state: ObserverState): void {
  while (state.pending.size > 0) {
    processPending(state);
  }
}

/** Enqueue a node for processing. */
function enqueueNode(state: ObserverState, node: Node): void {
  // Text nodes are handled through their parent element
  let target: Node = node;
  if (target.nodeType === Node.TEXT_NODE) {
    target = target.parentNode ?? target;
  }

  // If it's inside a shadow root, enqueue the host
  const root = target.getRootNode();
  if (root !== document && root instanceof ShadowRoot) {
    state.pending.add(root.host);
  } else {
    state.pending.add(target);
  }

  if (state.timer === null) {
    state.timer = setTimeout(() => {
      state.timer = null;
      if (state.running) processPending(state);
    }, state.settings.throttleMs);
  }
}

/** Start the observer. */
export function startObserver(settings: RtlDetectSettings): ObserverState {
  const state = createObserverState(settings);

  state.observer = new MutationObserver((mutations) => {
    if (!state.running) return;

    for (const mutation of mutations) {
      if (mutation.type === 'childList') {
        mutation.addedNodes.forEach((node) => enqueueNode(state, node));
      } else if (mutation.type === 'characterData') {
        const target = mutation.target;
        enqueueNode(state, target.parentElement ?? target);
      }
    }
  });

  state.observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
  });

  // Initial scan
  state.running = true;
  enqueueNode(state, document.body);

  return state;
}

/** Stop the observer. */
export function stopObserver(state: ObserverState): void {
  state.running = false;
  if (state.observer) {
    state.observer.disconnect();
    state.observer = null;
  }
  if (state.timer !== null) {
    clearTimeout(state.timer);
    state.timer = null;
  }
  state.pending.clear();

  // Clean up applied attributes
  document.querySelectorAll('[data-rtl-detect-applied="true"], [data-rtl-detect-font-applied="true"]').forEach((el) => {
    resetRtl(el as HTMLElement);
  });
}

/** Update observer settings. */
export function updateObserver(state: ObserverState, settings: RtlDetectSettings): void {
  state.settings = normalizeRtlDetectSettings(settings);
  // Re-process visible elements with new settings
  enqueueNode(state, document.body);
}

/** Check if observer is running. */
export function isObserverRunning(state: ObserverState): boolean {
  return state.running;
}
