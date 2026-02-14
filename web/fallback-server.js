const http = require('http');

const port = Number(process.env.PORT || 3000);
const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const html = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>Notes Demo</title>
    <style>
      body { font-family: sans-serif; margin: 40px auto; max-width: 760px; padding: 0 16px; }
      form { display: flex; gap: 8px; margin: 16px 0; }
      input { flex: 1; padding: 8px; }
      button { padding: 8px 12px; }
    </style>
  </head>
  <body>
    <h1>Notes Demo (Docker Fallback)</h1>
    <p>API: <code>${api}</code></p>
    <form id="f">
      <input id="content" placeholder="Write a note" />
      <button>Add</button>
    </form>
    <ul id="notes"></ul>
    <script>
      const api = ${JSON.stringify(api)};
      const notes = document.getElementById('notes');
      const form = document.getElementById('f');
      const content = document.getElementById('content');

      async function load() {
        const res = await fetch(api + '/notes');
        const data = await res.json();
        notes.innerHTML = data.map(n => '<li>' + n.content + '</li>').join('');
      }

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const value = content.value.trim();
        if (!value) return;
        await fetch(api + '/notes', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ content: value })
        });
        content.value = '';
        await load();
      });

      load();
    </script>
  </body>
</html>`;

http
  .createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(html);
  })
  .listen(port, '0.0.0.0', () => {
    console.log(`fallback web ready at http://0.0.0.0:${port}`);
  });
