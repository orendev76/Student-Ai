const http = require('http');

const hostname = '0.0.0.0';
const port = 9000;

const server = http.createServer((req, res) => {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html');
  res.end(`
    <!DOCTYPE html>
    <html>
    <head>
        <title>Student Schedule App</title>
        <style>
            body { font-family: Arial, sans-serif; padding: 50px; text-align: center; }
            .success { color: green; }
            .next { margin-top: 20px; }
            a { color: blue; text-decoration: none; font-size: 18px; }
            a:hover { text-decoration: underline; }
        </style>
    </head>
    <body>
        <h1 class="success">✓ Server is working!</h1>
        <p>Your system can run web servers successfully.</p>
        <div class="next">
            <p>The issue might be with Next.js specifically.</p>
            <p>Try running the production build instead:</p>
            <pre>npm run build && npm start</pre>
        </div>
    </body>
    </html>
  `);
});

server.listen(port, hostname, () => {
  console.log(`Simple test server running at http://${hostname}:${port}/`);
  console.log('Press Ctrl+C to stop');
});

server.on('error', (err) => {
  console.error('Server error:', err);
});