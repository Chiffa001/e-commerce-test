# Next.js E-Commerce (test assignment)

Авторизация с автоматическим обновлением JWT-токенов поверх [DummyJSON](https://dummyjson.com).
Подробное ТЗ и пошаговый план — в [`docs/`](./docs).

## Стек

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **HeroUI v3** (UI-kit, актуальная версия NextUI) + **Tailwind CSS v4**

## Запуск

```bash
yarn install
cp .env.example .env   # API_BASE_URL=https://dummyjson.com
yarn dev               # http://localhost:3000
```

Тестовый аккаунт DummyJSON (поля логина предзаполнены): **`emilys`** / **`emilyspass`**.

Скрипты: `yarn dev` · `yarn build` · `yarn start` · `yarn lint` · `yarn test` (Vitest) · `yarn test:watch`.

## Маршруты

| Путь | Доступ | Назначение |
| --- | --- | --- |
| `/` | — | редирект на `/dashboard` или `/login` по сессии |
| `/login` | публичный | форма входа |
| `/dashboard` | защищённый | SSR: профиль + корзины + продукты |
| `/auth/refresh` | — | route handler: обновляет токены (или чистит сессию) и редиректит на `next`/`/login` |

Выход — Server Action `logoutAction` (чистит токены и редиректит на `/login`); отдельного `/logout`-маршрута нет.

## Архитектура

Браузер **никогда** не ходит в DummyJSON напрямую — только через серверную часть
Next (Server Components для SSR-чтения, Server Actions для действий). Токены лежат
в **httpOnly cookies** и в клиентский JS не попадают.

```
src/
  lib/                      # общая инфраструктура (модули зависят от неё, не наоборот)
    utils/                  # общие утилиты (+ тесты)
      format-price.ts
      session/              # токены в httpOnly cookies (read / write)
      server-action/        # toErrorMessage / redirectOnSessionExpiry
    api/core/
      client/               # apiFetch: auth + авто-refresh + single-flight + retry
      refresh/              # single-flight менеджер refresh
      errors/               # ApiError / SessionExpiredError (+ utils/guards)
      config.ts, types.ts
  modules/<feature>/        # фиче-модули: auth, user, products, carts
    index.ts                # публичный API модуля (types + actions + components)
    api.ts                  # обёртки эндпоинтов (server-only, приватные)
    actions.ts              # Server Actions
    types.ts
    components/
```

**Масштабируемость API.** Новый эндпоинт = новая функция-обёртка над `apiFetch`
в `modules/<feature>/api.ts`; базовую логику (auth, refresh, ошибки) переписывать
не нужно.

**Публичный API модуля.** Каждый `modules/<feature>/index.ts` ре-экспортирует
types + actions + components. `api.ts` помечен `server-only` и в barrel **не**
попадает — иначе server-only код утёк бы в клиентский бандл; его импортируют по
явному пути только серверные компоненты и собственные actions модуля.

## Token refresh

- **Проактивный refresh в `proxy`** (главный путь): перед рендером защищённого
  роута proxy декодирует `exp` access-токена; если истёк/отсутствует — делает
  один `POST /auth/refresh`, кладёт новую пару в `Set-Cookie` (браузер сохраняет
  ротированные токены) и прокидывает свежий access в downstream-рендер через
  request-cookies. Так SSR-refresh **персистится** — нет повторных refresh и
  ложного логаута.
- **Fallback в `apiFetch`:** при `401` сначала проверяет, можно ли записать cookie
  (`canWriteCookies`). В Server Action / Route Handler — обновляет токены, пишет
  cookie и **прозрачно повторяет** запрос один раз. В рендере Server Component
  записать cookie нельзя, поэтому `apiFetch` **не рефрешит** (чтобы не сжечь
  одноразовый refresh-токен без персиста), а бросает `TokenRefreshRequiredError`;
  страница уводит на route handler **`/auth/refresh`**, который делает
  **единственный** refresh, ставит `Set-Cookie` и возвращает назад. Так
  персистится refresh при **любом** 401 и без двойного обновления.
- **Single refresh:** дедупликация через общий `Map`, ключ — значение
  refresh-токена → один `POST /auth/refresh` на всех. Один и тот же
  single-flight используют **и `proxy`, и `apiFetch`, и `/auth/refresh`**.
- **Изоляция сессий:** httpOnly cookies + ключ-по-refresh-токену → refresh одной
  сессии не влияет на другие.
- При невозможности обновить → `SessionExpiredError`; в SSR редирект на route handler
  **`/auth/refresh`**, который при мёртвом/отсутствующем refresh-токене чистит cookie и
  ведёт на `/login` — так оптимистичный `proxy` не зацикливает `/dashboard ↔ /login`.

## Тесты

Vitest покрывает чистые утилиты: `ApiError`, `apiErrorFromResponse`, type-guards,
`toErrorMessage` и `redirectOnSessionExpiry` (с моками `next/navigation` и сессии).
`server-only` в тестах нейтрализуется через alias на пустой модуль (`vitest.config.mts`).

```bash
yarn test
```

## Особенность этой версии Next.js

`middleware` переименован в **`proxy`** (`proxy.ts` в корне) — используется для
оптимистичной защиты роутов по наличию cookie; авторитетная проверка токена
происходит в data-слое.
