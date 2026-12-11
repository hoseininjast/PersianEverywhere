import {
  isSiteExcluded,
  type JalaliDatesSettings,
} from '@persian-everywhere/jalali-dates';
import { PageConverter } from '../page-converter';

/**
 * Jalali dates module: converts Gregorian dates to the Shamsi calendar in page
 * text, including text that is added or changed later.
 */
export class JalaliDatesModule {
  private converter: PageConverter | null = null;

  constructor(
    private settings: JalaliDatesSettings,
    private readonly hostname: string,
  ) {}

  private get shouldRun(): boolean {
    return this.settings.enabled && !isSiteExcluded(this.hostname, this.settings);
  }

  start(): void {
    if (!this.shouldRun || this.converter) return;
    this.converter = new PageConverter(document, { settings: this.settings });
    this.converter.start();
  }

  stop(): void {
    this.converter?.stop();
    this.converter = null;
  }

  update(settings: JalaliDatesSettings): void {
    this.settings = settings;
    if (!this.shouldRun) {
      this.stop();
      return;
    }
    if (this.converter) this.converter.update(settings);
    else this.start();
  }
}
