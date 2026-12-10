import { createServer } from 'node:http';

const server = createServer((request, response) => {
    if (request.method === 'GET' && request.url === '/health') {
        response.statusCode = 200;
        response.setHeader('Content-Type', 'application/json');
        response.end(JSON.stringify({ status: 'ok' }));

        return;
    }

    response.statusCode = 404;
    response.end('Not Found');
});

server.listen(3000, '127.0.0.1', () => {
    console.log('Сервер слушает http://127.0.0.1:3000');
});
