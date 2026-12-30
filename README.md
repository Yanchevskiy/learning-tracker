# Learning Tracker

Личный трекер учебных задач и прогресса — пет-проект для глубокого освоения **бэкенд-разработки** с опорой на опыт во фронтенде (Vue и TypeScript).

Единый HTTP-контракт последовательно реализуется в отдельных сервисах (`server-node/`, `server-fastify/`, `server-nestjs/`, `server-go/`) поверх общей базы PostgreSQL (`db/migrations/`) и проверяется независимым набором контрактных тестов (`api-tests/`) и тонким Vue-клиентом (`client/`).

## Локальная среда

Для проекта используем **Node.js 22.24.0 LTS** и **npm 12.2.3**. Выполни команды из корня репозитория:

```sh
nvm install
npm install -g npm@12.2.3
node --version  # v22.24.0
npm --version   # 12.2.3
```

`nvm install` читает версию из `.nvmrc`, устанавливает и активирует Node.js. В новом терминале из корня проекта достаточно выполнить `nvm use`.

## Структура репозитория и запуск

Инструкции по запуску и проверкам описаны в `README.md` каждого модуля:

- [`server-node/`](./server-node/README.md) — эталонный HTTP-сервер на встроенном `node:http` (in-memory).
- [`client/`](./client/README.md) — тонкий клиент на Vue 3, TypeScript и Vite (проксирует `/api/*` на активный сервер `http://127.0.0.1:3000`).
- `api-tests/` *(Глава 2)* — независимые чёрноящичные HTTP-тесты (`node:test` + `fetch`) и контракт OpenAPI.
- `server-fastify/` *(Главы 2–3)* — реализация на Fastify, TypeScript и чистом SQL (`pg`).
- `db/` *(Глава 3)* — версионированные SQL-миграции PostgreSQL.
- `server-nestjs/` *(Глава 4)* — модульный сервер на NestJS с серверными сессиями и проверкой прав доступа.
- `server-go/` *(Глава 6)* — реализация маршрутов задач на Go (`net/http`) поверх общей БД и общих сессий.

## Базовый контракт API

- `GET /health` — проверка состояния сервера (`200 OK`, `{"status":"ok"}`).
- `GET /tasks` — получение списка задач (`200 OK`, JSON-массив задач).
- `POST /tasks` — создание задачи (`201 Created` с созданной задачей, `400 Bad Request` или `413 Payload Too Large` с `{"error":"..."}`).
- `PATCH /tasks/:id` — изменение статуса задачи (`200 OK` с обновлённой задачей, `400 Bad Request` при неверном вводе или `404 Not Found`, если задача отсутствует).

## План обучения

1. **HTTP и Node.js (`server-node/`).** Реализуем API на встроенном `node:http`: маршруты, потоковое чтение JSON, коды ответа и поведение event loop. Подключаем тонкий клиент на Vue.
2. **Контрактные тесты и Fastify (`api-tests/`, `server-fastify/`).** Пишем чёрноящичные HTTP-тесты на `node:test` и `fetch`, затем создаём реализацию на Fastify с TypeScript: схемы валидации, единый формат ошибок, логи `pino`, `graceful shutdown`, разбор CORS и генерация OpenAPI.
3. **SQL и PostgreSQL (`db/migrations/`, `server-fastify/`).** Поднимаем PostgreSQL в `docker compose`, пишем SQL-миграции и подключаем БД через `pg.Pool` на чистом SQL без ORM. Разделяем слои сервера, добавляем направления, транзакции, фильтрацию, прогресс и разбор `EXPLAIN ANALYZE`.
4. **NestJS, аутентификация и безопасность (`server-nestjs/`).** Создаём модульную реализацию на NestJS поверх той же БД, добавляем пользователей, серверные сессии в PostgreSQL, cookie `HttpOnly`/`SameSite`, проверку прав доступа (защита от IDOR) и rate limiting.
5. **Интеграционные тесты, Reverse Proxy и деплой (`docker-compose.yml`, CI).** Настраиваем тестовую БД для `api-tests/`, упаковываем сервисы в Docker-образы, ставим перед клиентом и API reverse proxy, настраиваем CI и разворачиваем приложение.
6. **Go и два бэкенда за Reverse Proxy (`server-go/`).** Реализуем маршруты задач на Go (`net/http`) с `context.Context`, общей БД и проверкой сессий из Главы 4, оставляя `/api/auth/*` на NestJS за общим reverse proxy.
