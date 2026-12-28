# Learning Tracker

Личный трекер учебных задач и прогресса — пет-проект для глубокого освоения **бэкенд-разработки** с опорой на опыт во фронтенде (Vue и TypeScript).

Начинаем с минимального HTTP-сервера на `node:http` и тонкого клиента на Vue, а затем последовательно реализуем единый контракт API в отдельных папках (`server-node/`, `server-fastify/`, `server-nestjs/`, `server-go/`) поверх общей базы PostgreSQL (`db/migrations/`) и единого набора контрактных HTTP-тестов (`api-tests/`).

## Локальная среда

Для проекта используем **Node.js 22.24.0 LTS** и **npm 12.2.3**. Выполни команды из корня репозитория:

```sh
nvm install
npm install -g npm@12.2.3
node --version  # v22.24.0
npm --version   # 12.2.3
```

`nvm install` читает версию из `.nvmrc`, устанавливает и активирует Node.js. В новом терминале из корня проекта достаточно выполнить `nvm use`.

## Запуск приложения (Глава 1)

1. В первом терминале из корня репозитория запусти HTTP-сервер:

```sh
node server/index.mjs
```

Сервер начнёт слушать `http://127.0.0.1:3000` (задачи пока хранятся в памяти процесса).

2. Во втором терминале установи зависимости клиента и запусти Vite dev-сервер:

```sh
cd client
npm install
npm run dev
```

Открой `http://localhost:5173`. Запросы браузера к `/api/*` проксируются Vite на `http://127.0.0.1:3000/*`.

## Маршруты API

- `GET /health` — проверка состояния сервера (`200 OK`, `{"status":"ok"}`).
- `GET /tasks` — получение списка задач (`200 OK`, JSON-массив задач).
- `POST /tasks` — создание задачи (`201 Created` с созданной задачей или `400 Bad Request` с `{"error":"..."}`).
- `PATCH /tasks/:id` — изменение статуса задачи (`200 OK` с обновлённой задачей, `400 Bad Request` при неверном вводе или `404 Not Found`, если задача отсутствует).

Пример создания и обновления задачи через `curl`:

```sh
curl -i -X POST http://127.0.0.1:3000/tasks \
  -H 'Content-Type: application/json' \
  -d '{"title":"Разобрать HTTP-запрос"}'

curl -i -X PATCH http://127.0.0.1:3000/tasks/1 \
  -H 'Content-Type: application/json' \
  -d '{"done":true}'
```

## План обучения

1. **HTTP и Node.js (`server/` → `server-node/`).** Реализуем API на встроенном `node:http`: маршруты, потоковое чтение JSON, коды ответа и поведение event loop. Подключаем тонкий клиент на Vue.
2. **Контрактные тесты и Fastify (`api-tests/`, `server-fastify/`).** Пишем чёрноящичные HTTP-тесты на `node:test` и `fetch`, затем создаём реализацию на Fastify с TypeScript: схемы валидации, единый формат ошибок, логи `pino`, `graceful shutdown`, разбор CORS и генерация OpenAPI.
3. **SQL и PostgreSQL (`db/migrations/`, `server-fastify/`).** Поднимаем PostgreSQL в `docker compose`, пишем SQL-миграции и подключаем БД через `pg.Pool` на чистом SQL без ORM. Разделяем слои сервера, добавляем направления, транзакции, фильтрацию, прогресс и разбор `EXPLAIN ANALYZE`.
4. **NestJS, аутентификация и безопасность (`server-nestjs/`).** Создаём модульную реализацию на NestJS поверх той же БД, добавляем пользователей, серверные сессии в PostgreSQL, cookie `HttpOnly`/`SameSite`, проверку прав доступа (защита от IDOR) и rate limiting.
5. **Интеграционные тесты, Reverse Proxy и деплой (`docker-compose.yml`, CI).** Настраиваем тестовую БД для `api-tests/`, упаковываем сервисы в Docker-образы, ставим перед клиентом и API reverse proxy, настраиваем CI и разворачиваем приложение.
6. **Go и два бэкенда за Reverse Proxy (`server-go/`).** Реализуем маршруты задач на Go (`net/http`) с `context.Context`, общей БД и проверкой сессий из Главы 4, оставляя `/api/auth/*` на NestJS за общим reverse proxy.
