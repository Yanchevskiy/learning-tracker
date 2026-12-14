import { createServer } from 'node:http';

/** @typedef {{ id: number, title: string, done: boolean }} Task */

/** @type {Task[]} */
const tasks = [];
let nextTaskId = 1;

/**
 * @param {import('node:http').ServerResponse} response
 * @param {number} statusCode
 * @param {Task | Task[] | { status: 'ok' } | { error: string }} body
 */
function sendJson(response, statusCode, body) {
    response.statusCode = statusCode;
    response.setHeader('Content-Type', 'application/json');
    response.end(JSON.stringify(body));
}

/** @param {import('node:http').IncomingMessage} request */
async function readJsonBody(request) {
    let rawBody = '';

    request.setEncoding('utf-8');

    for await (const chunk of request) {
        rawBody += chunk;
    }

    return JSON.parse(rawBody);
}

const server = createServer(async (request, response) => {
    if (request.method === 'GET') {
        switch (request.url) {
            case '/health':
                sendJson(response, 200, { status: 'ok' });
                return;

            case '/tasks':
                sendJson(response, 200, tasks);
                return;
        }
    }

    if (request.method === 'POST' && request.url === '/tasks') {
        let parsedBody;

        try {
            parsedBody = await readJsonBody(request);
        } catch {
            sendJson(response, 400, { error: 'Не удалось прочитать JSON' });
            return;
        }

        const title = typeof parsedBody?.title === 'string' ? parsedBody.title.trim() : '';

        if (!title) {
            sendJson(response, 400, { error: 'Введите название задачи' });
            return;
        }

        /** @type {Task} */
        const task = { id: nextTaskId, title, done: false };

        tasks.push(task);
        nextTaskId += 1;

        sendJson(response, 201, task);
        return;
    }

    if (request.method === 'PATCH') {
        const { pathname } = new URL(request.url ?? '/', 'http://127.0.0.1');
        const taskRouteMatch = pathname.match(/^\/tasks\/([^/]+)$/);

        if (taskRouteMatch) {
            const rawTaskId = taskRouteMatch[1];
            const taskId = Number(rawTaskId);

            if (!/^\d+$/.test(rawTaskId) || !Number.isSafeInteger(taskId) || taskId < 1) {
                sendJson(response, 400, { error: 'Некорректный ID задачи' });
                return;
            }

            let parsedBody;

            try {
                parsedBody = await readJsonBody(request);
            } catch {
                sendJson(response, 400, { error: 'Не удалось прочитать JSON' });
                return;
            }

            const taskDoneStatus = parsedBody?.done;

            if (typeof taskDoneStatus !== 'boolean') {
                sendJson(response, 400, { error: 'Поле done должно быть булевым' });
                return;
            }

            const foundTask = tasks.find((task) => task.id === taskId);

            if (!foundTask) {
                sendJson(response, 404, { error: 'Задача не найдена' });
                return;
            }

            foundTask.done = taskDoneStatus;

            sendJson(response, 200, foundTask);
            return;
        }
    }

    sendJson(response, 404, { error: 'Not Found' });
});

// Локальный запуск node index.mjs
// Проверка GET curl -i http://127.0.0.1:3000/tasks|health|unknown
// Проверка POST curl -i http://127.0.0.1:3000/tasks -H 'Content-Type: application/json' -d '{"title":"  Изучить HTTP  "}'
// curl отправка запроса из терминала
// Флаг -i вывод статуса и заголовка ответа
// Флаг -H заголовок запроса
// Флаг -d тело запроса
// Флаг -X PATCH явно выбирает метод
server.listen(3000, '127.0.0.1', () => {
    console.log('Сервер слушает http://127.0.0.1:3000');
});
