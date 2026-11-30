import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');

// Start electron
console.log('Starting Luv-Neo Electron App...');
const electronProcess = spawn(
  process.platform === 'win32' ? 'npm.cmd' : 'npm',
  ['run', 'start'],
  { cwd: root, stdio: 'inherit', shell: true }
);

electronProcess.on('close', (code) => {
  console.log(`Luv-Neo process closed with code ${code}`);
});
