# Store listing text

Copy-paste material for the Chrome Web Store and Firefox Add-ons (AMO).
Images are in `store/images/` (rendered by `npm run images`):

| File | Use |
| --- | --- |
| `screenshot-1-pages.png`, `screenshot-2-popup.png`, `screenshot-3-options.png` | Screenshots, 1280×800 (Chrome and AMO) |
| `promo-small-440x280.png` | Chrome small promo tile |
| `marquee-1400x560.png` | Chrome marquee promo tile |
| `../apps/extension/public/icons/icon-128.png` | Store icon |
| `../docs/images/banner.png` | GitHub social preview (Settings → Social preview) |

---

## English

**Name:** Persian Everywhere – Shamsi dates, Persian typing & RTL

**Short description (≤132 chars):**
Jalali dates, Persian typing fixes and right-to-left text with the Vazirmatn font. Open source.

**Category:** Productivity (Chrome) · Language Support / Other (AMO)

**Description:**

Persian Everywhere makes the Persian web feel native. It bundles three independent modules, each with its own on/off switch:

📅 Jalali dates
Shows the Gregorian dates on the pages you visit in the Jalali (Solar Hijri, Shamsi) calendar used in Iran and Afghanistan, so you never have to convert "Dec 8, 2026" in your head again.
• Converts dates as you browse: 2026-12-08, Dec 8, 2026, 8 December 2026, 12/08/2026 and more.
• Reads the exact date behind GitHub's "on Dec 8" and similar time elements.
• Hover any converted date to see the original text.
• Formats like ۱۷ آذر ۱۴۰۵, ۱۴۰۵/۰۹/۱۷ or سه‌شنبه ۱۷ آذر ۱۴۰۵, or your own pattern; Persian or Latin digits; Persian or Finglish month names.

⌨️ Persian typing
Fixes the text you type in any box, without breaking the caret or undo history.
• Arabic ي/ك → Persian ی/ک.
• Optional digit normalization: Persian ۱۲۳, Latin 123, or off.
• Persian punctuation: ? → ؟ and , → ،.
• Fix after each space or punctuation mark, or fix the whole field with a shortcut (default Ctrl+Shift+F).
• Skips passwords, emails, URLs, search boxes and code editors.

↔️ RTL & Persian font
• Applies dir="rtl" to blocks that are predominantly Persian/Arabic.
• Optionally applies the bundled Vazirmatn font — no external requests.
• Never overrides a direction the page set explicitly; skips code blocks and editors.

One popup for all three: toggle each module, turn everything off for the current site, see today's Jalali date, and convert between Gregorian and Jalali. Every module has its own excluded-sites list.

Accurate: the calendar math uses the astronomical leap-year rule (1403 leap, 1404 common, 1408 leap) and is tested against three independent references.

Private: no data leaves your browser. No analytics, no network requests, no account. Open source under the MIT license; the three modules are also published as npm packages.

**Permission justifications (Chrome):**
- `storage` — saves your settings (module switches, formats, digits, excluded sites).
- `activeTab` — lets the popup read the current tab's site name for the "On this site" switch.
- Content script on http/https pages — needed to find and convert dates, fix text fields and apply text direction in the page. Nothing is read or sent anywhere.

**Single purpose (Chrome):** Make Persian-language web pages easier to read and write: Jalali dates, Persian text fixes and right-to-left text direction.

**Data usage (Chrome) / data collection (AMO):** The extension does not collect or transmit any user data.

---

## فارسی

**نام:** پرشین اوری‌ویر – تاریخ شمسی، راست‌به‌چپ و تایپ فارسی

**توضیح کوتاه:**
تاریخ میلادی هر سایت را شمسی ببینید، تایپ فارسی را اصلاح کنید (ي→ی، ك→ک) و متن فارسی را راست‌به‌چپ با قلم وزیرمتن بخوانید. متن‌باز.

**توضیحات:**

پرشین اوری‌ویر وب فارسی را بومی‌تر می‌کند. سه ماژول مستقل دارد و هر کدام کلید روشن/خاموش خودش را:

📅 تاریخ شمسی
تاریخ‌های میلادی صفحه‌هایی را که باز می‌کنید به تاریخ هجری شمسی نشان می‌دهد؛ دیگر لازم نیست «Dec 8, 2026» را در ذهن‌تان تبدیل کنید.
• تبدیل خودکار تاریخ‌ها هنگام مرور: 2026-12-08، Dec 8, 2026، 8 December 2026، 12/08/2026 و قالب‌های دیگر.
• خواندن تاریخ دقیق پشت عبارت‌هایی مثل «on Dec 8» در گیت‌هاب.
• با نگه‌داشتن نشانگر روی تاریخ تبدیل‌شده، متن اصلی دیده می‌شود.
• قالب‌هایی مثل ۱۷ آذر ۱۴۰۵، ۱۴۰۵/۰۹/۱۷، سه‌شنبه ۱۷ آذر ۱۴۰۵ یا الگوی دلخواه؛ ارقام فارسی یا لاتین؛ نام ماه فارسی یا فینگلیش.
• عبارت‌های نسبی، کادرهای متنی، بلوک‌های کد و ویرایشگرها دست‌نخورده می‌مانند.

⌨️ تایپ فارسی
متن هر کادری را که تایپ می‌کنید اصلاح می‌کند، بدون خراب‌کردن مکان نشانگر یا تاریخچه واگرد.
• تبدیل ي/ك عربی به ی/ک فارسی.
• یکدست‌سازی اختیاری ارقام: فارسی ۱۲۳، لاتین 123 یا خاموش.
• نشانه‌گذاری فارسی: ? ← ؟ و , ← ،.
• اصلاح پس از هر فاصله/نشانه، یا اصلاح کل کادر با میان‌بر (پیش‌فرض Ctrl+Shift+F).
• دست‌نزدن به رمز، ایمیل، نشانی، جست‌وجو و ویرایشگرهای کد.

↔️ راست‌به‌چپ و فونت فارسی
• گذاشتن dir="rtl" روی بلوک‌هایی که بیشترشان فارسی/عربی است.
• اعمال اختیاری فونت وزیرمتنِ همراه افزونه — بدون هیچ درخواست شبکه‌ای.
• هرگز روی جهتی که خود صفحه تعیین کرده اعمال نمی‌شود؛ بلوک‌های کد و ویرایشگرها را رد می‌کند.

یک پنجره برای همه: روشن/خاموش‌کردن هر ماژول، خاموش‌کردن همه برای سایت فعلی، نمایش تاریخ شمسی امروز و مبدل دوطرفه میلادی ⇄ شمسی. هر ماژول فهرست مستثنای خودش را دارد.

دقیق: محاسبات تقویم بر پایه قاعده نجومی کبیسه است (۱۴۰۳ کبیسه، ۱۴۰۴ عادی، ۱۴۰۸ کبیسه) و با سه مرجع مستقل آزموده شده است.

حریم خصوصی: هیچ داده‌ای از مرورگر شما خارج نمی‌شود. بدون آمارگیری، بدون درخواست شبکه، بدون حساب کاربری. متن‌باز با مجوز MIT؛ سه ماژول به‌صورت بسته‌های npm هم منتشر می‌شوند.

---

## Privacy policy (both stores)

Persian Everywhere does not collect, store, or transmit any personal or browsing
data. Settings are stored with the browser's extension storage (`storage.sync`),
which your browser may sync between your own devices. The extension makes no
network requests.
