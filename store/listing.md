# Store listing text

Copy-paste material for the Chrome Web Store and Firefox Add-ons (AMO).
Images are in `store/images/` (rendered by `npm run images`):

| File | Use |
| --- | --- |
| `screenshot-1-pages.png`, `screenshot-2-popup.png`, `screenshot-3-options.png` | Screenshots, 1280×800 (Chrome and AMO) |
| `promo-small-440x280.png` | Chrome small promo tile |
| `marquee-1400x560.png` | Chrome marquee promo tile |
| `../public/icons/icon-128.png` | Store icon |
| `../docs/images/banner.png` | GitHub social preview (Settings → Social preview) |

---

## English

**Name:** Shamsi Dator – Jalali dates on every page

**Short description (≤132 chars):**
See Gregorian dates on any website in the Jalali (Shamsi) calendar. Hover a date to see the original. Open source.

**Category:** Productivity (Chrome) · Language Support / Other (AMO)

**Description:**

Shamsi Dator shows the Gregorian dates on the pages you visit in the Jalali (Solar Hijri, Shamsi) calendar used in Iran and Afghanistan, so you never have to convert "Dec 8, 2026" in your head again.

What it does
• Converts dates as you browse: 2026-12-08, Dec 8, 2026, 8 December 2026, 12/08/2026 and more.
• Reads the exact date behind GitHub's "on Dec 8" and similar time elements.
• Hover any converted date to see the original text.
• Leaves alone what it should: relative phrases ("3 days ago"), text boxes, code blocks and editors.
• Stays fast on heavy, constantly changing pages such as GitHub, Gmail and dashboards.

Your choice of format
• Formats like ۱۷ آذر ۱۴۰۵, ۱۴۰۵/۰۹/۱۷ or سه‌شنبه ۱۷ آذر ۱۴۰۵, or your own pattern.
• Persian or Latin digits; Persian or Finglish month names (Azar).
• Decide how ambiguous dates like 03/04/2026 are read.
• Turn it off for one site with one click, or keep a list of excluded sites.

The toolbar popup shows today's Jalali date and has a small two-way Gregorian ⇄ Jalali converter.

Accurate: the calendar math uses the astronomical leap-year rule (1403 leap, 1404 common, 1408 leap) and is tested against three independent references.

Private: no data leaves your browser. No analytics, no network requests, no account. Open source under the MIT license.

**Permission justifications (Chrome):**
- `storage` — saves your settings (format, digits, excluded sites).
- `activeTab` — lets the popup read the current tab's site name for the "On this site" switch.
- Content script on http/https pages — needed to find and convert dates in the page text. Nothing is read or sent anywhere.

**Single purpose (Chrome):** Display Gregorian dates on web pages in the Jalali (Shamsi) calendar.

**Data usage (Chrome) / data collection (AMO):** The extension does not collect or transmit any user data.

---

## فارسی

**نام:** شمسی‌دیتور – تاریخ شمسی در همه صفحه‌ها

**توضیح کوتاه:**
تاریخ‌های میلادی هر سایت را به تاریخ شمسی ببینید. با نگه‌داشتن نشانگر روی تاریخ، تاریخ اصلی نمایش داده می‌شود. متن‌باز.

**توضیحات:**

شمسی‌دیتور تاریخ‌های میلادی صفحه‌هایی را که باز می‌کنید به تاریخ هجری شمسی نشان می‌دهد؛ دیگر لازم نیست «Dec 8, 2026» را در ذهن‌تان تبدیل کنید.

امکانات
• تبدیل خودکار تاریخ‌ها هنگام مرور: 2026-12-08، Dec 8, 2026، 8 December 2026، 12/08/2026 و قالب‌های دیگر.
• خواندن تاریخ دقیق پشت عبارت‌هایی مثل «on Dec 8» در گیت‌هاب.
• با نگه‌داشتن نشانگر روی تاریخ تبدیل‌شده، متن اصلی دیده می‌شود.
• عبارت‌های نسبی («3 days ago»)، کادرهای متنی، بلوک‌های کد و ویرایشگرها دست‌نخورده می‌مانند.
• روی صفحه‌های سنگین و پویا مثل گیت‌هاب، جیمیل و داشبوردها سریع می‌ماند.

قالب دلخواه
• قالب‌هایی مثل ۱۷ آذر ۱۴۰۵، ۱۴۰۵/۰۹/۱۷، سه‌شنبه ۱۷ آذر ۱۴۰۵ یا الگوی دلخواه شما.
• ارقام فارسی یا لاتین؛ نام ماه فارسی یا فینگلیش (Azar).
• تعیین نحوه خواندن تاریخ‌های مبهم مثل 03/04/2026.
• خاموش‌کردن برای یک سایت با یک کلیک یا فهرست سایت‌های مستثنا.

پنجره افزونه تاریخ شمسی امروز را نشان می‌دهد و یک مبدل دوطرفه میلادی ⇄ شمسی دارد.

دقیق: محاسبات تقویم بر پایه قاعده نجومی کبیسه است (۱۴۰۳ کبیسه، ۱۴۰۴ عادی، ۱۴۰۸ کبیسه) و با سه مرجع مستقل آزموده شده است.

حریم خصوصی: هیچ داده‌ای از مرورگر شما خارج نمی‌شود. بدون آمارگیری، بدون درخواست شبکه، بدون حساب کاربری. متن‌باز با مجوز MIT.

---

## Privacy policy (both stores)

Shamsi Dator does not collect, store, or transmit any personal or browsing data.
Settings are stored with the browser's extension storage (`storage.sync`), which
your browser may sync between your own devices. The extension makes no network
requests.
