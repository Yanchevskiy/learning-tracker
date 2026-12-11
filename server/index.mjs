import { createServer } from 'node:http';

const tasks = [];

function sendJson(response, statusCode, body) {
    response.statusCode = statusCode;
    response.setHeader('Content-Type', 'application/json');
    response.end(JSON.stringify(body));
}

const server = createServer((request, response) => {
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

    sendJson(response, 404, { error: 'Not Found' });
});

// Локальный запуск node index.mjs
// Проверка curl -i http://127.0.0.1:3000
// curl отправка запроса из терминала, -i вывод статуса и заголовка ответа
server.listen(3000, '127.0.0.1', () => {
    console.log('Сервер слушает http://127.0.0.1:3000');
});
