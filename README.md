# Nyarłathøtep

Публічний сайт: <https://nyar7ath0tep.pp.ua>. Astro збирає статичний HTML; наявні Cloudflare Workers, API, D1 та адмінка не є частиною цієї збірки.

## Розробка

Використовуйте версію Node з `.node-version`.

```sh
npm ci
npm run dev
npm run build
npx wrangler dev --port 8787
```

`astro dev` призначений для роботи над сторінками. Для перевірки правил адрес і редиректів використовуйте `wrangler dev`. Локальний сервер статичних файлів не імітує API чи D1. У Cloudflare наявна команда `npx wrangler deploy` спочатку запускає збірку відповідно до `wrangler.jsonc`, а тоді викладає лише `dist/`.

## Структура

- `src/layouts` і `src/components`: спільна розмітка, шапка, меню та футер.
- `src/site`: маршрути, підписи меню та перемикач мов.
- `src/content/pages`: вміст і метадані кожної сторінки, окремо українською, російською й англійською.
- `public`: CSS, JavaScript, зображення, правила перенаправлень і карта сайту.

`scripts/preserve-urls.mjs` зберігає формат файлів попередньої версії: українська без префікса, `/ru/` і `/en/` з окремими сторінками. Для порівняння першої збірки з попереднім Git-комітом запустіть `node scripts/check-migration.mjs 90d80afea8a423240bb7a486a0bee17c12664ecb` після `npm run build`.
