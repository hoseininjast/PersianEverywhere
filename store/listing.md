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

**نام:** فارسی همه‌جا – تاریخ شمسی و نوشتن فارسی

**توضیح کوتاه:**
تاریخ میلادی رو شمسی ببین، متن فارسی رو موقع نوشتن اصلاح کن و با قلم وزیرمتن راست‌به‌چپ بخون. متن‌باز.

**توضیحات:**

فارسی همه‌جا خواندن و نوشتن فارسی تو وب رو راحت‌تر می‌کنه. سه بخش مستقل داره و هر کدوم کلید روشن/خاموش خودش رو داره:

📅 تاریخ شمسی
تاریخ‌های میلادی هر صفحه رو خودکار به شمسی نشون می‌ده؛ دیگه لازم نیست «Dec 8, 2026» رو تو ذهنت تبدیل کنی.
• موقع مرور، تاریخ‌ها رو خودکار تبدیل می‌کنه: 2026-12-08، Dec 8, 2026، 8 December 2026، 12/08/2026 و قالب‌های دیگه.
• تاریخ دقیق پشت عبارت‌هایی مثل «on Dec 8» تو GitHub رو هم می‌خونه.
• وقتی نشانگر رو روی تاریخ تبدیل‌شده نگه داری، متن اصلی دیده می‌شه.
• قالب‌هایی مثل ۱۷ آذر ۱۴۰۵، ۱۴۰۵/۰۹/۱۷، سه‌شنبه ۱۷ آذر ۱۴۰۵ یا الگوی دلخواه؛ رقم‌های فارسی یا لاتین؛ اسم ماه فارسی یا لاتین.
• به عبارت‌های نسبی، کادرهای متن، بلوک‌های کد و ویرایشگرها دست نمی‌زنه.

⌨️ نوشتن فارسی
متنی که تو هر کادر می‌نویسی رو اصلاح می‌کنه، بدون اینکه مکان نشانگر یا تاریخچه Undo خراب بشه.
• ي/ك عربی رو به ی/ک فارسی تبدیل می‌کنه.
• رقم‌ها رو اختیاری یکدست می‌کنه: فارسی ۱۲۳، لاتین 123 یا بدون تغییر.
• علامت‌های فارسی: ? ← ؟ و , ← ،.
• بعد از هر فاصله یا علامت اصلاح می‌کنه، یا کل کادر رو با میان‌بر (پیش‌فرض Ctrl+Shift+F) اصلاح می‌کنه.
• به رمز، ایمیل، نشانی، جست‌وجو و ویرایشگرهای کد دست نمی‌زنه.

↔️ متن راست‌به‌چپ و قلم فارسی
• dir="rtl" رو روی بلوک‌هایی می‌ذاره که بیشتر متنشون فارسی یا عربیه.
• قلم وزیرمتن همراه افزونه رو اختیاری اعمال می‌کنه، بدون هیچ درخواست شبکه‌ای.
• اگه صفحه خودش جهت متن رو تعیین کرده باشه، بهش دست نمی‌زنه؛ بلوک‌های کد و ویرایشگرها رو هم رد می‌کنه.

همه‌چیز تو یک پنجره: هر بخش رو جدا روشن یا خاموش کن، همه رو برای سایت فعلی خاموش کن، تاریخ شمسی امروز رو ببین یا میلادی و شمسی رو به هم تبدیل کن. هر بخش فهرست خودش رو برای سایت‌های استثنا داره.

دقیق: محاسبات تقویم از قاعده نجومی کبیسه استفاده می‌کنن (۱۴۰۳ کبیسه، ۱۴۰۴ عادی، ۱۴۰۸ کبیسه) و با سه مرجع مستقل آزمایش شده.

خصوصی: هیچ داده‌ای از مرورگرت خارج نمی‌شه. بدون آمارگیری، بدون درخواست شبکه و بدون حساب کاربری. متن‌باز با مجوز MIT؛ هر سه بخش به‌صورت بسته‌های npm هم منتشر می‌شن.

---

## Privacy policy (both stores)

Persian Everywhere does not collect, store, or transmit any personal or browsing
data. Settings are stored with the browser's extension storage (`storage.sync`),
which your browser may sync between your own devices. The extension makes no
network requests.
