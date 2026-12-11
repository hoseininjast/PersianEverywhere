import {
  fixEntireField,
  fixOnInput,
  isSiteExcluded,
  matchesShortcut,
  type FixResult,
  type TextFixerSettings,
} from '@persian-everywhere/text-fixer';

/**
 * Typing module: fixes Arabic yeh/kaf, digits and punctuation while typing in
 * <input>/<textarea> fields. Works in "on space" mode (after a separator) or
 * "shortcut" mode (a keyboard shortcut converts the whole field).
 */
export class TextFixerModule {
  private settings: TextFixerSettings;
  private attached = false;

  private readonly onInput = (event: Event): void => {
    if (!this.shouldRun || this.settings.mode !== 'on-space') return;
    const input = event.target;
    if (!isTextControl(input) || (event as InputEvent).isComposing) return;
    this.apply(input, fixOnInput(input, this.settings));
  };

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (!this.shouldRun || this.settings.mode !== 'shortcut') return;
    if (!matchesShortcut(event, this.settings.shortcut)) return;
    const input = event.target;
    if (!isTextControl(input)) return;
    event.preventDefault();
    this.apply(input, fixEntireField(input, this.settings));
  };

  constructor(
    settings: TextFixerSettings,
    private readonly hostname: string,
  ) {
    this.settings = settings;
  }

  private get shouldRun(): boolean {
    return this.settings.enabled && !isSiteExcluded(this.hostname, this.settings);
  }

  start(): void {
    if (this.attached || !this.shouldRun) return;
    document.addEventListener('input', this.onInput, true);
    window.addEventListener('keydown', this.onKeyDown, true);
    this.attached = true;
  }

  stop(): void {
    if (!this.attached) return;
    document.removeEventListener('input', this.onInput, true);
    window.removeEventListener('keydown', this.onKeyDown, true);
    this.attached = false;
  }

  update(settings: TextFixerSettings): void {
    this.settings = settings;
    if (!this.shouldRun) this.stop();
    else this.start();
  }

  /**
   * Write the fixed text back. Fixes replace one character with one character,
   * so `setRangeText(..., 'preserve')` keeps the caret where the user left it
   * and keeps the native undo history intact.
   */
  private apply(input: HTMLInputElement | HTMLTextAreaElement, result: FixResult | null): void {
    if (!result || !result.changed || result.text === input.value) return;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    input.setRangeText(result.text, 0, input.value.length, 'preserve');
    if (start !== null && end !== null) {
      const max = input.value.length;
      input.setSelectionRange(Math.min(start, max), Math.min(end, max));
    }
  }
}

function isTextControl(target: EventTarget | null): target is HTMLInputElement | HTMLTextAreaElement {
  return (
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLInputElement && ['text', 'search', 'url', 'tel'].includes(target.type))
  );
}
