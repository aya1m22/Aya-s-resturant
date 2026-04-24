const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

// Determine python executable in venv if available
const repoRoot = path.resolve(__dirname, '..');
const venvPython = path.join(repoRoot, '..', 'venv', 'Scripts', 'python.exe');
let python = 'python';
if (fs.existsSync(venvPython)) {
  python = venvPython;
}

console.log('Starting Django development server using:', python);

const managePy = path.join(repoRoot, 'manage.py');
const child = spawn(python, [managePy, 'runserver'], { stdio: ['inherit', 'pipe', 'pipe'] });

child.stdout.on('data', (data) => {
  process.stdout.write(data.toString());
});
child.stderr.on('data', (data) => {
  process.stderr.write(data.toString());
});

child.on('exit', (code, signal) => {
  console.log(`Django process exited with code=${code} signal=${signal}`);
  process.exit(code);
});

// Poll server until it's up
const host = '127.0.0.1';
const port = 8000;
const maxAttempts = 30;
let attempts = 0;

function check() {
  attempts += 1;
  const req = http.request({ host, port, method: 'GET', path: '/' }, (res) => {
    console.log(`Server connected at http://${host}:${port}/ (status ${res.statusCode})`);
    // Keep streaming child output; do not exit
  });
  req.on('error', (err) => {
    if (attempts < maxAttempts) {
      setTimeout(check, 1000);
    } else {
      console.error('Failed to connect to Django dev server after multiple attempts:', err.message);
      // leave process running so user can inspect
    }
  });
  req.end();
}

setTimeout(check, 500);
