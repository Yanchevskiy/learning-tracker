// @ts-check
import { createServer } from 'node:http';

class HttpError extends Error {
    /**
     * @param {number} statusCode
     * @param {string} message
     */
    constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
    }
}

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

/**
 * @param {import('node:http').IncomingMessage} request
 * @param {import('node:http').ServerResponse} response
 * @param {unknown} error
 */
function handleHttpError(request, response, error) {
    if (response.headersSent) {
        return;
    }

    if (error instanceof HttpError) {
        if (error.statusCode === 413) {
            response.setHeader('Connection', 'close');
            response.on('finish', () => request.destroy());
        }

        sendJson(response, error.statusCode, { error: error.message });
        return;
    }

    console.error(error);
    sendJson(response, 500, { error: 'Внутренняя ошибка сервера' });
}

/**
 * @param {import('node:http').IncomingMessage} request
 * @returns {Promise<Record<string, unknown>>}
 */
async function readJsonBody(request) {
    const MAX_BYTES = 64 * 1024; // 64Kb

    const chunks = [];
    let totalBytes = 0;

    for await (const chunk of request.iterator({ destroyOnReturn: false })) {
        totalBytes += chunk.byteLength;

        if (totalBytes > MAX_BYTES) {
            throw new HttpError(413, 'Слишком большое тело запроса');
        }

        chunks.push(chunk);
    }

    const rawBody = Buffer.concat(chunks, totalBytes).toString('utf-8');
    let parsedBody;

    try {
        parsedBody = JSON.parse(rawBody);
    } catch {
        throw new HttpError(400, 'Не удалось прочитать JSON');
    }

    if (typeof parsedBody !== 'object' || parsedBody === null || Array.isArray(parsedBody)) {
        throw new HttpError(400, 'Тело запроса должно быть JSON-объектом');
    }

    return parsedBody;
}

const server = createServer(async (request, response) => {
    try {
        let pathname = '';

        try {
            pathname = new URL(request.url ?? '/', 'http://127.0.0.1').pathname;
        } catch {
            throw new HttpError(400, 'Некорректный URL');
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
            const parsedBody = await readJsonBody(request);
            const title = typeof parsedBody.title === 'string' ? parsedBody.title.trim() : '';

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

                const parsedBody = await readJsonBody(request);
                const taskDoneStatus = parsedBody.done;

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
    } catch (error) {
        handleHttpError(request, response, error);
    }
});

const host = process.env.HOST || '127.0.0.1';
const rawPort = process.env.PORT?.trim();
const port = rawPort ? Number(rawPort) : 3000;

if (!Number.isInteger(port) || port < 0 || port > 65535) {
    console.error(`Некорректный PORT: ${process.env.PORT}`);
    process.exit(1);
}

server.listen(port, host, () => {
    const address = server.address();
    const actualPort = typeof address === 'object' && address !== null ? address.port : port;

    console.log(`Сервер слушает http://${host}:${actualPort}`);
});

let isShuttingDown = false;

/** @param {NodeJS.Signals} signal */
function shutdown(signal) {
    if (isShuttingDown) {
        return;
    }

    isShuttingDown = true;
    console.log(`Получен ${signal}, закрываем сервер...`);

    server.close(() => {
        console.log('Сервер корректно остановлен');
        process.exit(0);
    });

    setTimeout(() => {
        console.error('Таймаут остановки, принудительный выход');
        process.exit(1);
    }, 5000).unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
