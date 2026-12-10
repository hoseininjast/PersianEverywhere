<div align="center">

<img src="docs/images/banner.png" alt="شمسی‌دیتور: تاریخ‌های میلادی وب به تاریخ شمسی" width="100%">

<br>

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-ea580c?style=for-the-badge&logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)
[![Chrome](https://img.shields.io/badge/Chrome-111%2B-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](#-نصب)
[![Firefox](https://img.shields.io/badge/Firefox-142%2B-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white)](#-نصب)
[![License: MIT](https://img.shields.io/badge/License-MIT-16a34a?style=for-the-badge)](LICENSE)

[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](tsconfig.json)
[![Tests](https://img.shields.io/badge/tests-80%20passing-brightgreen?logo=vitest&logoColor=white)](tests)
[![Calendar](https://img.shields.io/badge/calendar-cross--checked%20×3-orange)](#-دقت-محاسبات)
[![Privacy](https://img.shields.io/badge/tracking-zero-black)](#-حریم-خصوصی)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-ff69b4)](CONTRIBUTING.md)

**[English](README.md)**

</div>

<div dir="rtl">

---

**شمسی‌دیتور** افزونه‌ای برای کروم و فایرفاکس است که تاریخ‌های میلادی صفحه‌هایی را که باز می‌کنید به **تاریخ هجری شمسی** تبدیل می‌کند؛ مثلاً <code dir="ltr">Dec 8, 2026</code> می‌شود «۱۷ آذر ۱۴۰۵». اگر نشانگر را روی تاریخ تبدیل‌شده نگه دارید، متن اصلی دیده می‌شود.

<p align="center">
  <img src="docs/images/before-after.png" alt="صفحه‌ای شبیه گیت‌هاب قبل و بعد از شمسی‌دیتور" width="100%">
</p>

## 💡 چرا یک افزونه دیگر؟

| | |
| --- | --- |
| 🔁 **خود صفحه را تبدیل می‌کند** | بیشتر افزونه‌های تاریخ شمسی در فروشگاه‌ها مبدل دستی یا تقویم‌اند. شمسی‌دیتور تاریخ‌ها را در خود صفحه تبدیل می‌کند و برای کروم و فایرفاکس از یک کد TypeScript با مجوز MIT ساخته می‌شود. |
| 🧩 **صفحه را خراب نمی‌کند** | متن را درجا عوض می‌کند و هیچ عنصری اضافه نمی‌کند. صفحه‌های React، جیمیل و گیت‌هاب سالم می‌مانند، هر تغییر فوراً برگشت‌پذیر است و تاریخ کامل از ویژگی `datetime` خوانده می‌شود. |
| 🎯 **کبیسه‌ها درست است** | بر پایه قاعده نجومی است: ۱۴۰۳ کبیسه، ۱۴۰۴ عادی و ۱۴۰۸ کبیسه. آزمون‌ها نتیجه را روزبه‌روز با سه مرجع مستقل مقایسه می‌کنند. |

## ✨ امکانات

<table>
<tr>
<td valign="top">

**در صفحه**
- 📅 تشخیص تاریخ‌های ISO، ماه‌اول، روزاول و عددی ([جدول قالب‌ها](#-قالب‌های-پشتیبانی‌شده))
- 🕰️ خواندن ویژگی `datetime` در `<time>` و `<relative-time>` (حتی داخل shadow root باز)
- 🖱️ نمایش تاریخ اصلی با نگه‌داشتن نشانگر روی تاریخ
- 🙈 دست‌نزدن به عبارت‌های نسبی («3 days ago»)، کادرهای ورودی، بلوک کد، ویرایشگرها و نشانی‌های اینترنتی
- ⚡ سریع روی صفحه‌های سنگین و پویا: `MutationObserver` با تأخیر و پردازش در برش‌های ۱۰ میلی‌ثانیه‌ای

**در پنجره افزونه**
- ☀️ تاریخ شمسی امروز
- 🔌 خاموش‌کردن برای **همین سایت** با یک کلیک (بدون بارگذاری دوباره)
- 🎨 تنظیم سریع قالب، ارقام و نام ماه
- 🔄 مبدل دوطرفه میلادی ⇄ شمسی

**در صفحه تنظیمات**
- الگوهای آماده یا الگوی دلخواه
- ارقام فارسی یا لاتین؛ نام ماه فارسی یا فینگلیش
- فهرست سایت‌های مستثنا

</td>
<td width="330" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/popup-dark.png">
  <img src="docs/images/popup-light.png" alt="پنجره افزونه" width="320">
</picture>
</td>
</tr>
</table>

### 📋 قالب‌های پشتیبانی‌شده

| در صفحه | نتیجه | توضیح |
| --- | --- | --- |
| <code dir="ltr">2026-12-08</code> | ۱۷ آذر ۱۴۰۵ | ISO، سال‌اول |
| <code dir="ltr">Dec 8, 2026</code> | ۱۷ آذر ۱۴۰۵ | ماه‌اول، با یا بدون روز هفته |
| <code dir="ltr">8 December 2026</code> | ۱۷ آذر ۱۴۰۵ | روزاول |
| <code dir="ltr">12/25/2026</code> | ۴ دی ۱۴۰۵ | عددی بدون ابهام |
| <code dir="ltr">12/08/2026</code> | بسته به تنظیمات | حدس از زبان صفحه، ماه/روز، روز/ماه یا تبدیل‌نکردن |
| <code dir="ltr">3 days ago</code> · <code dir="ltr">1405/09/17</code> | *بدون تغییر* | نسبی یا از قبل شمسی |

## 📦 نصب

> [!NOTE]
> نسخه فروشگاهی به‌زودی منتشر می‌شود. تا آن زمان از فایل zip یا سورس نصب کنید.

<div dir="ltr">

```bash
npm ci
npm run package
```

</div>

- **کروم، اج، بریو:** `chrome://extensions` ← روشن‌کردن *Developer mode* ← *Load unpacked* ← پوشه `dist/chrome`
- **فایرفاکس ۱۴۲ به بعد:** `about:debugging#/runtime/this-firefox` ← *Load Temporary Add-on…* ← فایل `dist/firefox/manifest.json`

## 🎯 دقت محاسبات

فایل [`src/core/jalali.ts`](src/core/jalali.ts) الگوریتم بورکوفسکی را از راه عدد روز ژولینی پیاده می‌کند و برای سال‌های ۶۱− تا ۳۱۷۷ شمسی معتبر است.

| مرجع | چه چیزی مقایسه می‌شود |
| --- | --- |
| 🇮🇷 تقویم رسمی | نوروز ۱۳۰۰، ۱۳۵۷ و ۱۳۹۵ تا ۱۴۰۵؛ کبیسه‌های ۱۴۰۳ ✔︎، ۱۴۰۴ ✘ و ۱۴۰۸ ✔︎ |
| 🐍 jdatetime | همه سال‌های ۱۲۰۰ تا ۱۶۰۰ و ۴٬۳۱۹ روز نمونه |
| 🐍 convertdate | همه سال‌های ۱۳۰۰ تا ۱۵۰۰ |
| 🌐 ICU (همان `Intl` مرورگر) | **تک‌تک روزها** از ۱۹۰۰ تا ۲۱۲۴ میلادی |
| 🔁 رفت‌وبرگشت | هر روز از سال ۱۰۰۰ تا ۳۰۰۰ میلادی |

## 🔒 حریم خصوصی

شمسی‌دیتور هیچ داده‌ای جمع نمی‌کند و **هیچ درخواست شبکه‌ای** نمی‌فرستد. تنظیمات فقط در حافظه افزونه در مرورگر شما ذخیره می‌شود.

## 🛠️ توسعه

<div dir="ltr">

```bash
npm test
npm run demo      # http://localhost:5178
npm run package
npm run images    # ساخت دوباره تصاویر README و فروشگاه
```

</div>

راهنمای مشارکت: [CONTRIBUTING.md](CONTRIBUTING.md)

## 🚧 محدودیت‌های شناخته‌شده

- تاریخ بدون سال (<code dir="ltr">Dec 8</code>) فقط وقتی تبدیل می‌شود که ویژگی `datetime` سال را مشخص کند.
- سال دورقمی و نام ماه‌های غیرانگلیسی هنوز تشخیص داده نمی‌شوند.
- shadow root بسته و iframe از دامنه دیگر در دسترس نیستند.

## 📄 مجوز

[MIT](LICENSE)

</div>

<div align="center">
<br>
<img src="docs/images/logo.svg" width="48" alt="">
<br>
<sub>با ☀️ برای همه کسانی که به «آذر» فکر می‌کنند، نه December.</sub>
</div>
