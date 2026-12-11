import {
  convertText,
  detectOptionsFor,
  renderMatch,
  isYearlessDate,
  mightContainDate,
  parseDatetimeAttribute,
  type DetectOptions,
  type JalaliDatesSettings,
  type Segment,
} from '@persian-everywhere/jalali-dates';
import { Tooltip } from './tooltip';

/**
 * Converts dates in a live document and keeps converting as the page changes.
 *
 * Design notes
 * - Text is replaced *in place* (Text.data), never by splitting nodes or
 *   inserting elements. Frameworks such as React keep references to their text
 *   nodes; changing a node's data keeps those references valid, and when the
 *   framework later rewrites the text we see a characterData mutation and
 *   simply convert again.
 * - Every change is recorded (original + converted text) so it can be undone
 *   exactly when the user turns the extension off for the site.
 * - DOM mutations are batched: nodes are queued and processed after a short
 *   delay, in time-boxed slices, so heavy pages (GitHub, Gmail, dashboards)
 *   never block the main thread for long.
 */

const THROTTLE_MS = 200;
const SLICE_BUDGET_MS = 10;
const HIGHLIGHT_NAME = 'persian-everywhere';

/** Elements whose content is never touched (tag names, lower case). */
const SKIP_TAGS = new Set([
  'script',
  'style',
  'noscript',
  'template',
  'textarea',
  'input',
  'select',
  'option',
  'code',
  'pre',
  'kbd',
  'samp',
  'var',
  'svg',
  'math',
  'iframe',
  'canvas',
  'head',
  'title',
]);

/** Same rules as a selector, for checking the ancestors of a mutated node. */
const SKIP_SELECTOR = [
  ...SKIP_TAGS,
  '[contenteditable]:not([contenteditable="false" i])',
  '[data-persian-everywhere="off"]',
  '[data-shamsi-dator="off"]',
  // Code views that don't use <code>/<pre>.
  '.blob-code',
  '.react-code-text',
  '.CodeMirror',
  '.cm-editor',
  '.monaco-editor',
  '.ace_editor',
].join(',');

const DATETIME_SELECTOR = 'time[datetime], relative-time[datetime], local-time[datetime], time-ago[datetime]';

interface TextRecord {
  original: string;
  converted: string;
  segments: Segment[];
  /**
   * Highlight ranges. StaticRange on purpose: browsers update every *live*
   * Range on every DOM mutation, which becomes quadratic with thousands of
   * converted dates. Records are dropped as soon as their text changes, so
   * static ranges never go stale for long.
   */
  ranges: AbstractRange[];
}

export interface PageConverterOptions {
  settings: JalaliDatesSettings;
}

export class PageConverter {
  private settings: JalaliDatesSettings;
  private detect: DetectOptions;
  private readonly doc: Document;
  private readonly observer: MutationObserver;
  private readonly records = new Map<Text, TextRecord>();
  /** Elements that show a tooltip as a whole (relative-time with relative text). */
  private elementTips = new WeakMap<Element, string>();
  /** Parent elements of converted text nodes: fast hover check. */
  private convertedParents = new WeakSet<Element>();
  private readonly observedRoots = new WeakSet<Node>();
  private readonly pending = new Set<Node>();
  private walker: TreeWalker | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private running = false;
  private highlight: Highlight | null = null;
  private tooltip: Tooltip | null = null;

  constructor(doc: Document, opts: PageConverterOptions) {
    this.doc = doc;
    this.settings = opts.settings;
    this.detect = detectOptionsFor(this.settings, this.prefersMdy());
    this.observer = new MutationObserver((records) => this.onMutations(records));
  }

  get isRunning(): boolean {
    return this.running;
  }

  /** Number of text nodes currently converted (for tests and the popup). */
  get convertedCount(): number {
    return this.records.size;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    const body = this.doc.body;
    if (!body) return;
    this.setupHighlight();
    if (this.settings.tooltip) {
      this.tooltip = new Tooltip(this.doc, (target, x, y) => this.tipAt(target, x, y));
    }
    this.observe(body);
    this.enqueue(body);
    this.flush(); // First slice right away; the rest continues in the background.
  }

  stop(): void {
    if (!this.running) return;
    this.running = false;
    this.observer.disconnect();
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
    this.pending.clear();
    this.walker = null;
    this.revertAll();
    this.tooltip?.destroy();
    this.tooltip = null;
    if (this.highlight && typeof CSS !== 'undefined' && CSS.highlights) {
      CSS.highlights.delete(HIGHLIGHT_NAME);
    }
    this.highlight = null;
  }

  /** Apply new settings: undo everything and convert again. */
  update(settings: JalaliDatesSettings): void {
    this.stop();
    this.settings = settings;
    this.detect = detectOptionsFor(settings, this.prefersMdy());
    this.start();
  }

  /** Process everything queued, synchronously. Used by tests. */
  flushAll(): void {
    while (this.pending.size > 0 || this.walker) this.flush(Infinity);
  }

  // ---------------------------------------------------------------- scanning

  private prefersMdy(): boolean {
    const lang = this.doc.documentElement.lang || (typeof navigator !== 'undefined' ? navigator.language : '');
    return /^en(-us)?$/i.test(lang.trim()) || lang.trim() === '';
  }

  private observe(root: Node): void {
    this.observer.observe(root, { childList: true, subtree: true, characterData: true });
    this.observedRoots.add(root);
  }

  private onMutations(records: MutationRecord[]): void {
    for (const r of records) {
      if (r.type === 'characterData') {
        // Skip the echo of our own writes.
        const rec = this.records.get(r.target as Text);
        if (rec && rec.converted === (r.target as Text).data) continue;
        this.enqueue(r.target);
      } else {
        r.addedNodes.forEach((n) => this.enqueue(n));
      }
    }
  }

  private enqueue(node: Node): void {
    // Changes inside an observed shadow root (e.g. <relative-time>) mean
    // "re-check the host element".
    const root = node.getRootNode();
    if (root !== this.doc && root instanceof ShadowRoot) {
      this.pending.add(root.host);
    } else {
      this.pending.add(node);
    }
    if (this.timer === null) this.timer = setTimeout(() => this.flush(), THROTTLE_MS);
  }

  private flush(budget = SLICE_BUDGET_MS): void {
    this.timer = null;
    if (!this.running) return;
    const deadline = performance.now() + budget;
    let n = 0;

    for (;;) {
      if (!this.walker) {
        const next = this.pending.values().next();
        if (next.done) break;
        this.pending.delete(next.value);
        this.walker = this.walkerFor(next.value);
        if (!this.walker) {
          if ((++n & 63) === 0 && performance.now() > deadline) break;
          continue;
        }
      }
      const node = this.walker.nextNode();
      if (!node) {
        this.walker = null;
        continue;
      }
      if (node.nodeType === Node.TEXT_NODE) this.processText(node as Text);
      else this.processElement(node as Element);
      // Checking the clock is not free; do it every 64 nodes.
      if ((++n & 63) === 0 && performance.now() > deadline) break;
    }

    if ((this.walker || this.pending.size > 0) && this.timer === null) {
      // Yield to the page, then continue.
      this.timer = setTimeout(() => this.flush(), 0);
    }
  }

  /** A TreeWalker positioned *before* `root`, or null if root is off-limits. */
  private walkerFor(root: Node): TreeWalker | null {
    if (!root.isConnected) return null;
    const parent = root.nodeType === Node.ELEMENT_NODE ? (root as Element) : root.parentElement;
    if (!parent || this.isSkipped(parent)) return null;
    if (root.nodeType === Node.TEXT_NODE) {
      this.processText(root as Text);
      return null;
    }
    if (root.nodeType !== Node.ELEMENT_NODE) return null;
    const el = root as Element;
    if (el.matches(DATETIME_SELECTOR)) this.processElement(el);
    return this.doc.createTreeWalker(el, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => {
        if (n.nodeType === Node.TEXT_NODE) return NodeFilter.FILTER_ACCEPT;
        const e = n as Element;
        if (SKIP_TAGS.has(e.localName) || isEditable(e) || e.getAttribute('data-persian-everywhere') === 'off' || e.getAttribute('data-shamsi-dator') === 'off') {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });
  }

  private isSkipped(el: Element): boolean {
    // SKIP_SELECTOR covers contenteditable ancestors too.
    return this.doc.designMode === 'on' || el.closest(SKIP_SELECTOR) !== null;
  }

  private processElement(el: Element): void {
    if (el.matches(DATETIME_SELECTOR)) this.processDatetime(el);
  }

  /** Convert one text node. Returns true if it is (now) converted. */
  private processText(node: Text): boolean {
    const data = node.data;
    const rec = this.records.get(node);
    if (rec) {
      if (rec.converted === data) return true; // Our own write.
      this.forget(node, rec); // The page changed the text; start over.
    }
    if (!mightContainDate(data)) return false;
    const result = convertText(data, this.settings, this.detect);
    if (!result) return false;
    this.write(node, data, result.text, result.segments);
    return true;
  }

  private write(node: Text, original: string, converted: string, segments: Segment[]): void {
    node.data = converted;
    const ranges: AbstractRange[] = [];
    if (this.highlight) {
      for (const s of segments) {
        const r = new StaticRange({ startContainer: node, startOffset: s.start, endContainer: node, endOffset: s.end });
        ranges.push(r);
        this.highlight.add(r);
      }
    }
    this.records.set(node, { original, converted, segments, ranges });
    if (node.parentElement) this.convertedParents.add(node.parentElement);
  }

  private forget(node: Text, rec: TextRecord): void {
    for (const r of rec.ranges) this.highlight?.delete(r);
    this.records.delete(node);
  }

  /**
   * Elements such as <time datetime> and GitHub's <relative-time>: the
   * attribute carries the exact date even when the visible text doesn't.
   */
  private processDatetime(el: Element): void {
    const parsed = parseDatetimeAttribute(el.getAttribute('datetime') ?? '');
    if (!parsed) return;
    const root: Node = el.shadowRoot ?? el;
    if (el.shadowRoot && !this.observedRoots.has(el.shadowRoot)) this.observe(el.shadowRoot);

    const texts = textNodesIn(this.doc, root).filter((t) => t.data.trim() !== '');
    let converted = false;
    for (const t of texts) if (this.processText(t)) converted = true;
    if (converted) return;

    const visible = texts.map((t) => t.data).join('');
    if (texts.length === 1 && isYearlessDate(visible)) {
      const rendered = renderMatch({ date: parsed.date }, this.settings);
      // "Dec 8" / "on Dec 8": the year is known from the attribute.
      const t = texts[0]!;
      const m = /^(\s*(?:on\s+)?)(.*?)(\s*)$/is.exec(t.data)!;
      const prefix = m[1]!;
      const text = prefix + rendered + m[3]!;
      const start = prefix.length;
      this.write(t, t.data, text, [{ start, end: start + rendered.length, original: m[2]!, converted: rendered }]);
    } else {
      // Relative text ("3 days ago"): leave it, show the Jalali date on hover.
      const time = parsed.time ? { hour: parsed.time.hour, minute: parsed.time.minute } : undefined;
      this.elementTips.set(el, renderMatch({ date: parsed.date, ...(time ? { time } : {}) }, this.settings));
    }
  }

  private revertAll(): void {
    for (const [node, rec] of this.records) {
      if (node.data === rec.converted) node.data = rec.original;
    }
    this.records.clear();
    this.highlight?.clear();
    this.elementTips = new WeakMap();
    this.convertedParents = new WeakSet();
  }

  // ------------------------------------------------------------ decoration

  private setupHighlight(): void {
    if (!this.settings.underline || typeof CSS === 'undefined' || !CSS.highlights || typeof Highlight === 'undefined') {
      return;
    }
    try {
      this.highlight = new Highlight();
      CSS.highlights.set(HIGHLIGHT_NAME, this.highlight);
    } catch {
      // Some engines don't let an isolated content-script world register
      // highlights; dates still convert, just without the underline.
      this.highlight = null;
    }
  }

  /** What to show for the pointer at (x, y) over `target`, if anything. */
  private tipAt(target: Element, x: number, y: number): { text: string; rect: DOMRect } | null {
    if (this.convertedParents.has(target)) {
      for (const child of target.childNodes) {
        if (child.nodeType !== Node.TEXT_NODE) continue;
        const rec = this.records.get(child as Text);
        if (!rec || rec.converted !== (child as Text).data) continue;
        // A live Range only for the hovered element, only while hovering.
        const range = this.doc.createRange();
        for (const seg of rec.segments) {
          range.setStart(child, seg.start);
          range.setEnd(child, seg.end);
          for (const rect of range.getClientRects()) {
            if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
              return { text: seg.original, rect };
            }
          }
        }
      }
    }
    // Element-level tips (relative-time etc.), including the shadow host.
    let el: Element | null = target;
    for (let depth = 0; el && depth < 4; depth++) {
      const tip = this.elementTips.get(el);
      if (tip) return { text: tip, rect: el.getBoundingClientRect() };
      el = el.parentElement ?? ((el.getRootNode() as ShadowRoot).host || null);
    }
    return null;
  }
}

/**
 * Is this element an editing host? Checked by attribute on purpose:
 * `isContentEditable` makes Chrome recompute styles, which turns into a
 * full style recalc per call while the page is changing.
 */
function isEditable(el: Element): boolean {
  const v = el.getAttribute('contenteditable');
  return v !== null && v.toLowerCase() !== 'false';
}

function textNodesIn(doc: Document, root: Node): Text[] {
  const out: Text[] = [];
  const w = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) out.push(n as Text);
  return out;
}
