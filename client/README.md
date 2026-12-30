# Vue-клиент Learning Tracker

## Запуск

Оба процесса удобно запускать прямо из корня репозитория в двух терминалах (предварительно выполнив `nvm use`):

1. В первом терминале подними любую реализацию API-сервера на порту `3000` (например, [`server-node`](../server-node/README.md)):

```sh
npm --prefix server-node start
```

2. Во втором терминале установи зависимости (при первом запуске) и подними Vite dev-сервер:

```sh
npm --prefix client install
npm --prefix client run dev
```

_(Либо перейди в папку `cd client` и запускай команды без `--prefix client`.)_ Открой адрес, который выведет Vite (`http://localhost:5173`).

## Структура

Клиент использует Feature-Sliced Design (FSD) со слоями `app` и `pages`. [Официальная документация FSD](https://feature-sliced.design/ru/docs/get-started/overview)

- [`src/app/`](./src/app) — запуск приложения, общий каркас, роутер и глобальные стили.
- [`src/pages/roadmap/`](./src/pages/roadmap) — маршрут обучения (`/`).
- [`src/pages/tasks/`](./src/pages/tasks) — список задач (`/tasks`), его загрузка и тесты.

Роутер импортирует страницы через `index.ts` их слайсов. Vite проксирует `/api/tasks` на `http://127.0.0.1:3000/tasks`. Правила структуры и форматирования описаны в [AGENTS.md](../AGENTS.md#архитектура-vue-клиента).

## Визуальный слой

- **Tailwind CSS** задаёт раскладку, отступы и адаптивность классами прямо в шаблонах Vue. [Руководство по utility-классам](https://tailwindcss.com/docs/styling-with-utility-classes)
- **Nuxt UI** даёт готовые поля форм, кнопки, чекбоксы и уведомления. Компоненты `UFormField`, `UInput`, `UButton` и `UCheckbox` доступны в шаблонах автоматически. [Документация компонентов](https://ui.nuxt.com/docs/components) · [Подключение к Vue и Vite](https://ui.nuxt.com/docs/getting-started/installation/vue)
- **Lucide** используется для иконок. Нужные иконки импортируем из `@lucide/vue`. [Lucide для Vue](https://lucide.dev/guide/vue)

Импорты Tailwind и Nuxt UI и общий шрифт находятся в [`main.css`](./src/app/styles/main.css).

## Проверки

- `npm run lint` — проверка кода и порядка блоков Vue через ESLint.
- `npm run format:check` — проверка форматирования. `npm run format` применяет форматирование Prettier.
- `npm run build` — проверка типов и сборка.
- `npm run test:unit -- --run` — однократный запуск тестов.
