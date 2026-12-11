import { effectiveModuleSettings, type ExtensionSettings } from '../shared/settings';
import { JalaliDatesModule } from './modules/jalali';
import { RtlDetectModule } from './modules/rtl';
import { TextFixerModule } from './modules/typing';

/**
 * Owns the three content modules and keeps them in sync with settings.
 *
 * Each module is started/stopped independently inside a try/catch, so a
 * failure in one (a broken page, an API the browser lacks) never stops the
 * others from working.
 */
export class ModuleRegistry {
  private readonly jalaliDates: JalaliDatesModule;
  private readonly textFixer: TextFixerModule;
  private readonly rtlDetect: RtlDetectModule;

  constructor(
    settings: ExtensionSettings,
    private readonly hostname: string,
  ) {
    this.jalaliDates = new JalaliDatesModule(effectiveModuleSettings('jalaliDates', hostname, settings), hostname);
    this.textFixer = new TextFixerModule(effectiveModuleSettings('textFixer', hostname, settings), hostname);
    this.rtlDetect = new RtlDetectModule(effectiveModuleSettings('rtlDetect', hostname, settings), hostname);
    this.apply(settings);
  }

  /** Push new settings to every module, with per-site overrides applied. */
  apply(settings: ExtensionSettings): void {
    const host = this.hostname;
    safe('jalali-dates', () => this.jalaliDates.update(effectiveModuleSettings('jalaliDates', host, settings)));
    safe('text-fixer', () => this.textFixer.update(effectiveModuleSettings('textFixer', host, settings)));
    safe('rtl-detect', () => this.rtlDetect.update(effectiveModuleSettings('rtlDetect', host, settings)));
  }

  stopAll(): void {
    safe('jalali-dates', () => this.jalaliDates.stop());
    safe('text-fixer', () => this.textFixer.stop());
    safe('rtl-detect', () => this.rtlDetect.stop());
  }
}

function safe(name: string, run: () => void): void {
  try {
    run();
  } catch (err) {
    console.error(`[Persian Everywhere] ${name} failed:`, err);
  }
}
