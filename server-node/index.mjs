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
    let pathname = '';

    try {
        pathname = new URL(request.url ?? '/', 'http://127.0.0.1').pathname;
    } catch {
        sendJson(response, 400, { error: 'Некорректный URL' });
        return;
    }


    if (request.method === 'GET') {
        switch (pathname) {
            case '/health':
                sendJson(response, 200, { status: 'ok' });
                return;

            case '/tasks':
                sendJson(response, 200, tasks);
                return;
        }
    }

    if (request.method === 'POST' && pathname === '/tasks') {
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

server.listen(3000, '127.0.0.1', () => {
    console.log('Сервер слушает http://127.0.0.1:3000');
});
