const http = require('node:http');

const server = http.createServer((request, response) => {
  response.setHeader('content-type', 'application/json');
  response.end(JSON.stringify({ service: 'kit-service', status: 'ok' }));
});

server.listen(process.env.PORT || 3000);
