# Vue-клиент Learning Tracker

## Запуск

1. В первом терминале из корня репозитория выполни `nvm use` и `node server/index.mjs`.
2. Во втором терминале из корня выполни `nvm use` и `cd client`. При первом запуске установи зависимости через `npm install`. Затем выполни `npm run dev` и открой адрес, который выведет Vite.

## Структура

Клиент использует Feature-Sliced Design (FSD) со слоями `app` и `pages`. [Официальная документация FSD](https://feature-sliced.design/ru/docs/get-started/overview)

- [`src/app/`](./src/app) — запуск приложения, общий каркас, роутер и глобальные стили.
- [`src/pages/roadmap/`](./src/pages/roadmap) — маршрут обучения (`/`).
- [`src/pages/tasks/`](./src/pages/tasks) — список задач (`/tasks`), его загрузка и тесты.

Роутер импортирует страницы через `index.ts` их слайсов. Vite проксирует `/api/tasks` на `http://127.0.0.1:3000/tasks`. Правила структуры и форматирования описаны в [AGENTS.md](../AGENTS.md#архитектура-vue-клиента).

## Проверки

- `npm run lint` — проверка кода и порядка блоков Vue через ESLint.
- `npm run format:check` — проверка форматирования. `npm run format` применяет форматирование Prettier.
- `npm run build` — проверка типов и сборка.
- `npm run test:unit -- --run` — однократный запуск тестов.

## Компоненты

Nuxt UI подключён к Vue через Vite. Компоненты с префиксом `U` доступны в шаблонах без ручного импорта. Для формы задач пригодятся [UFormField](https://ui.nuxt.com/docs/components/form-field), [UInput](https://ui.nuxt.com/docs/components/input) и [UButton](https://ui.nuxt.com/docs/components/button). [Настройка Nuxt UI для Vue](https://ui.nuxt.com/docs/getting-started/installation/vue)
