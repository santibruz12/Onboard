import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🚀 OnBoard HHRR - Iniciando aplicación...');

// Matar cualquier proceso previo
spawn('pkill', ['-f', 'tsx.*server'], { stdio: 'ignore' });
spawn('pkill', ['-f', 'vite.*5000'], { stdio: 'ignore' });

setTimeout(() => {
  // Iniciar backend
  const backend = spawn('npx', ['tsx', 'server/index.ts'], {
    cwd: __dirname,
    stdio: 'inherit',
    detached: false
  });

  // Iniciar frontend después de 2 segundos
  setTimeout(() => {
    const frontend = spawn('npm', ['run', 'dev'], {
      cwd: join(__dirname, 'client'),
      stdio: 'inherit',
      detached: false
    });

    console.log('✅ Aplicación iniciada - Frontend en puerto 5000');
  }, 2000);
}, 1000);