/**
 * One floating tooltip for the whole page, rendered in a closed shadow root
 * so page CSS can't restyle it and it can't restyle the page. Positioned
 * with `position: fixed`, so it is never clipped by `overflow: hidden`.
 */
export type TipLookup = (target: Element, x: number, y: number) => { text: string; rect: DOMRect } | null;

export class Tooltip {
  private readonly host: HTMLElement;
  private readonly box: HTMLElement;
  private frame = 0;
  private lastEvent: MouseEvent | null = null;
  private visibleText: string | null = null;
  private readonly onMove = (e: MouseEvent) => {
    this.lastEvent = e;
    if (!this.frame) this.frame = requestAnimationFrame(() => this.update());
  };
  private readonly onHide = () => this.hide();

  constructor(
    private readonly doc: Document,
    private readonly lookup: TipLookup,
  ) {
    this.host = doc.createElement('persian-everywhere-tooltip');
    // Inline styles through the CSSOM are allowed even under strict page CSP.
    Object.assign(this.host.style, {
      position: 'fixed',
      top: '0',
      left: '0',
      width: '0',
      height: '0',
      zIndex: '2147483647',
      pointerEvents: 'none',
    });
    const shadow = this.host.attachShadow({ mode: 'closed' });
    this.box = doc.createElement('div');
    this.box.setAttribute('role', 'tooltip');
    Object.assign(this.box.style, {
      position: 'fixed',
      display: 'none',
      maxWidth: '320px',
      padding: '4px 8px',
      borderRadius: '6px',
      background: 'rgba(24, 24, 27, 0.94)',
      color: '#fafafa',
      font: '12px/1.4 system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif',
      boxShadow: '0 2px 8px rgba(0,0,0,.25)',
      whiteSpace: 'pre-wrap',
      unicodeBidi: 'plaintext',
      pointerEvents: 'none',
    });
    shadow.append(this.box);
    (doc.documentElement ?? doc.body).append(this.host);
    doc.addEventListener('mousemove', this.onMove, { capture: true, passive: true });
    doc.addEventListener('scroll', this.onHide, { capture: true, passive: true });
    doc.addEventListener('mouseleave', this.onHide, { passive: true });
  }

  destroy(): void {
    this.doc.removeEventListener('mousemove', this.onMove, { capture: true });
    this.doc.removeEventListener('scroll', this.onHide, { capture: true });
    this.doc.removeEventListener('mouseleave', this.onHide);
    if (this.frame) cancelAnimationFrame(this.frame);
    this.host.remove();
  }

  private update(): void {
    this.frame = 0;
    const e = this.lastEvent;
    if (!e) return;
    const target = e.target instanceof Element ? e.target : null;
    const tip = target ? this.lookup(target, e.clientX, e.clientY) : null;
    if (!tip) return this.hide();
    if (this.visibleText !== tip.text) {
      this.box.textContent = tip.text;
      this.visibleText = tip.text;
    }
    this.box.style.display = 'block';
    const vw = this.doc.documentElement.clientWidth;
    const vh = this.doc.documentElement.clientHeight;
    const w = this.box.offsetWidth;
    const h = this.box.offsetHeight;
    let left = Math.min(Math.max(4, tip.rect.left), vw - w - 4);
    let top = tip.rect.bottom + 6;
    if (top + h > vh - 4) top = tip.rect.top - h - 6;
    left = Math.max(4, left);
    this.box.style.left = `${left}px`;
    this.box.style.top = `${Math.max(4, top)}px`;
  }

  private hide(): void {
    if (this.visibleText === null) return;
    this.box.style.display = 'none';
    this.visibleText = null;
  }
}
