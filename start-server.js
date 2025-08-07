const { spawn } = require('child_process');
const path = require('path');

console.log('Starting Student Schedule App...');
console.log('Working directory:', process.cwd());

// Start the Next.js dev server
const server = spawn('npm', ['run', 'dev'], {
  cwd: path.resolve(__dirname),
  stdio: 'inherit',
  shell: true,
  env: { ...process.env }
});

server.on('error', (err) => {
  console.error('Failed to start server:', err);
});

server.on('exit', (code) => {
  console.log(`Server exited with code ${code}`);
});

// Keep the process running
process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  server.kill();
  process.exit();
});