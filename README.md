# Siraj-Ai
هوشواره سراج — دستیار هوشمند عربی

## Forager company lookup (server-side)

افزونه‌ی سمت سرور `functions/api/forager-company.js` یک جست‌وجوی عمومی شرکت را با
Forager API انجام می‌دهد. کلید API هرگز به مرورگر فرستاده نمی‌شود.

### تنظیم متغیرها (فقط سمت سرور)

در Cloudflare Pages → Settings → Environment variables (یا فایل `.env` محلی خودت، که نباید commit شود) این دو متغیر را تنظیم کن:

- `FORAGER_ACCOUNT_ID` — شناسه‌ی حساب؛ از صفحه‌ی Profile در [app.forager.ai/profile](https://app.forager.ai/profile) کپی کن.
- `FORAGER_API_KEY` — کلید API؛ از [app.forager.ai/keys](https://app.forager.ai/keys) بساز.

`.env.example` فقط جای خالی این دو متغیر را نشان می‌دهد.

### مسیرها

- `GET /api/forager-company` — وضعیت تنظیمات (`configured`) را بدون افشای هیچ مقداری برمی‌گرداند.
- `POST /api/forager-company` با بدنه‌ی `{ "domain": "example.com" }` — جست‌وجوی یک شرکت با
  `POST https://api-v2.forager.ai/api/{account_id}/datastorage/organization_search/`
  و هدر `X-API-KEY`.

پاسخ‌های خطا: `400` دامنه نامعتبر، `404` شرکتی پیدا نشد، `402` اعتبار تمام شده،
`429` محدودیت نرخ، `502` خطای احراز هویت/اتصال، `504` تایم‌اوت، `500` تنظیمات ناقص.

هر درخواست Organization search یک اعتبار (credit) هزینه دارد؛ نتیجه‌ی خالی رایگان است.

### تست محلی (بدون درخواست واقعی)

```powershell
node --test functions/api/forager-company.test.mjs
```
