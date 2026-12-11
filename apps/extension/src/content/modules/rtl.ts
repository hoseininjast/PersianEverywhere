import {
  isSiteExcluded,
  startObserver,
  stopObserver,
  updateObserver,
  injectFontCss,
  type RtlDetectSettings,
} from '@persian-everywhere/rtl-detect';
// Inlined by scripts/build.mjs from assets/Vazirmatn.woff2. `typeof` keeps the
// module importable in tests or tools that don't define the constant.
declare const __VAZIRMATN_BASE64__: string | undefined;
const VAZIRMATN_WOFF2_BASE64 = typeof __VAZIRMATN_BASE64__ === 'string' ? __VAZIRMATN_BASE64__ : '';

/**
 * RTL module: applies `dir="rtl"` to predominantly Persian/Arabic text
 * blocks, and optionally the Vazirmatn Persian font.
 */
export class RtlDetectModule {
  private observer: ReturnType<typeof startObserver> | null = null;

  constructor(
    private settings: RtlDetectSettings,
    private readonly hostname: string,
  ) {}

  private get shouldRun(): boolean {
    return this.settings.enabled && !isSiteExcluded(this.hostname, this.settings);
  }

  start(): void {
    if (!this.shouldRun || this.observer) return;

    if (this.settings.applyFont && VAZIRMATN_WOFF2_BASE64) {
      try {
        injectFontCss(document, VAZIRMATN_WOFF2_BASE64);
      } catch (err) {
        console.warn('[Persian Everywhere] could not inject the Persian font', err);
      }
    }

    this.observer = startObserver(this.settings);
  }

  stop(): void {
    if (!this.observer) return;
    stopObserver(this.observer);
    this.observer = null;
  }

  update(settings: RtlDetectSettings): void {
    this.settings = settings;
    if (!this.shouldRun) {
      this.stop();
      return;
    }
    if (this.observer) updateObserver(this.observer, settings);
    else this.start();
  }
}
