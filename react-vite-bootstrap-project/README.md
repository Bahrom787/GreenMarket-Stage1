# GreenMarket — Stage 1 (Bootstrap → исполняемое приложение)

Фронтенд-приложение GreenMarket Stage 1 (React 18 + Vite 7 + TypeScript strict). Начато как
минимальный исполняемый каркас, к настоящему моменту содержит реализованные экраны Buyer MVP
и экран Map. Запуск из корня репозитория: `greenmarket-server.bat start` (или команды ниже).

## Требования

- Node.js 22 (так проверяет CI; на Node 18 не проверялось)
- npm 10

## Запуск

```bash
git clone <repo-url>
cd react-vite-bootstrap-project
npm ci        # ставит ровно то, что записано в package-lock.json
npm run dev
```

Приложение откроется на `http://localhost:5173`.

Другие команды:

```bash
npm run build     # production-сборка (tsc + vite build)
npm run preview   # предпросмотр production-сборки
npm run lint      # проверка ESLint
npm test          # модульные тесты Vitest
npx playwright test   # e2e-тесты (ответы API подменяются в самих тестах)
npm run format    # форматирование Prettier
```

## Маршруты

| Маршрут | Экран | Статус |
|---|---|---|
| `/` | Главная (дерево категорий + поиск) | реализован (buyer_mvp) |
| `/catalog` | Каталог (список, сортировка, пагинация) | реализован (buyer_mvp) |
| `/product/:productId` | Карточка товара (офферы, лента фото) | реализован (buyer_mvp) |
| `/map` | Карта продавцов (Leaflet) | реализован (screens/map + platform-core/map) |
| `/seller-list` | Список продавцов с фильтром | реализован (screens/seller-list + SellerFilter) |
| `/cart`, `/profile`, `/seller/:sellerId` | Заглушки | заглушки |

## Структура

```
src/
  app/             # App Shell: App.tsx, ErrorBoundary, NavigationContainer, RuntimeRouteSync
  buyer_mvp/       # Buyer MVP: экраны Главная/Каталог/Карточка товара, клиент Catalog API
  containers/      # BottomSheet, Modal, Overlay, Snackbar
  design-system/   # Реализация Design System: токены (colors/typography/scales), тема, компоненты
  layout/          # Layout-примитивы (Flex, Structure)
  platform-core/   # Рабочая копия greenmarket/GreenMarket/ (домены + contracts + runtime-слой)
                   # плюс домен Map (IMP-003.1, включая filters/SellerFilters.ts и __tests__/) и доп. экраны
  screens/         # Экраны приложения:
                   #   map/         — MapScreenView (585), MapBottomSheetContent, MapFabButton, map.css
                   #   seller-list/ — SellerListScreenView (296)
                   #   filter/      — общий выпадающий фильтр SellerFilter (168) + filter.css
                   #   PlaceholderScreen.tsx
  repositories/    # Резерв под существующие репозитории данных
  mocks/           # Резерв под тестовую инфраструктуру
  shared/          # Общие стили
main.tsx           # Точка входа
```

> ⚠️ `src/platform-core/` — рабочая копия эталонной библиотеки доменов из
> `greenmarket/GreenMarket/` корня репозитория. Часть файлов идентична, часть разошлась,
> а домен Map существует только здесь (в `greenmarket/` его нет). Сверка двух копий —
> незакрытая задача (см. `_inventory/CODE_INDEX.md` и `_inventory/TRACEABILITY.md` в корне).

## Используемые технологии

- React 18
- TypeScript (strict mode)
- Vite 7
- React Router 7
- Leaflet / react-leaflet (экран Map)
- ESLint + Prettier
- EditorConfig

## Команды npm

| Команда           | Назначение                       |
|-------------------|-----------------------------------|
| `npm install`     | установка зависимостей            |
| `npm run dev`     | запуск dev-сервера с hot reload   |
| `npm run build`   | production-сборка (tsc + vite)    |
| `npm run preview` | предпросмотр production-сборки    |
| `npm run lint`    | статическая проверка кода         |
| `npm run format`  | автоформатирование кода           |

## Ограничения этапа

- Реализованы продуктовые сценарии Buyer MVP (Главная/Каталог/Карточка товара), экран Map
  и список продавцов с выпадающим фильтром.
- Корзина, профиль и карточка продавца — заглушки (`PlaceholderScreen`
  или пустые ScreenDefinition в `src/platform-core/screens/`).
- Backend в репозитории отсутствует: Buyer MVP работает против внешнего REST Catalog API
  (`/catalog/groups`, `/catalog/products`, `/catalog/products/{id}`), см. `src/buyer_mvp/api.ts`.
- Автотесты: 2 теста в `src/platform-core/navigation-runtime-layer/` на `node:assert`
  и 3 теста домена Map в `src/platform-core/map/__tests__/` (все запускаются вручную через
  `npx tsx`, без jest/vitest и без CI); Playwright-сценарии Buyer MVP не написаны
  (см. `tests_folder/TZ_TESTING_BUYER_MVP.md` в корне репозитория).

## Воспроизводимая установка

`package-lock.json` должен совпадать с `package.json`: иначе `npm ci` падает. Это проверяет CI
(`.github/workflows/ci.yml`: `npm ci`, lint, тесты, сборка, Playwright). После изменения зависимостей
запускайте `npm install`, а не правьте lock-файл вручную, и коммитьте оба файла вместе.

## Уязвимости зависимостей (28.12.2026)

`npm audit` не находит ни одной, ни в production, ни в инструментах разработки. Что обновлено:

| Пакет | Было | Стало | Почему эта версия |
| --- | --- | --- | --- |
| `react-router-dom` | 6.30.6 | 7.18.8 | Исправление есть только в 7.18.3+. Версия 8 требует React 19 |
| `vite` | 5.4.21 | 7.3.8 | Исправлены dev-сервер и `esbuild`. Vite 8 меняет сборщик на Rolldown, это отдельная проверка |
| `@vitejs/plugin-react` | 4.7.0 | 5.2.0 | Нужна для Vite 7 |
| `vitest` | 4.1.10 | 4.1.12 | Vitest 5 требует более новых типов Node |
| `@typescript-eslint/*` | 7.18.0 | 8.77.0 | Исправлен `minimatch`; работает с ESLint 8 |

- Приложение использует только `BrowserRouter`, поэтому из изменений React Router 7 его касаются два.
  Относительных ссылок внутри `path="*"` у нас нет. Обновление адреса через `startTransition` ломало фильтры:
  при двух быстрых нажатиях второе терялось. Оно отключено в `App.tsx` (`useTransitions={false}`).
- Поддержка старых браузеров не изменилась: список задан в `build.target` в `vite.config.ts`.
- `npm install` из npm 10 падает на этом lock-файле с ошибкой `Cannot read properties of null (reading 'edgesOut')`.
  Меняйте зависимости через npm 11 (`npx npm@11 install`). `npm ci` работает в обеих версиях. Параметры `--force` и
  `--legacy-peer-deps` не нужны.
- CI падает, если в production-зависимостях появится уязвимость. Отсутствие предупреждений не доказывает,
  что приложение безопасно.
