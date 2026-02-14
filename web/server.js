const http = require('http');
const next = require('next');

const port = Number(process.env.PORT || 3000);
const host = '0.0.0.0';
const app = next({ dev: true, hostname: host, port });
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    http
      .createServer((req, res) => handle(req, res))
      .listen(port, host, () => {
        console.log(`next server ready on http://${host}:${port}`);
      });
  })
  .catch((err) => {
    console.error('failed to start next server', err);
    process.exit(1);
  });
