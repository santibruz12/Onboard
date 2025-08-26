import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🚀 Iniciando OnBoard HHRR...');

// Iniciar el servidor backend
console.log('📡 Iniciando servidor backend...');
const server = spawn('tsx', ['server/index.ts'], {
  cwd: __dirname,
  stdio: 'inherit',
  env: { ...process.env }
});

// Iniciar el cliente frontend
console.log('🌐 Iniciando cliente frontend...');
const client = spawn('npm', ['run', 'dev'], {
  cwd: join(__dirname, 'client'),
  stdio: 'inherit',
  env: { ...process.env }
});

// Manejar señales de cierre
process.on('SIGINT', () => {
  console.log('\n🔴 Cerrando OnBoard HHRR...');
  server.kill();
  client.kill();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🔴 Cerrando OnBoard HHRR...');
  server.kill();
  client.kill();
  process.exit(0);
});

server.on('close', (code) => {
  if (code !== 0) {
    console.error(`❌ Servidor backend cerró con código ${code}`);
  }
});

client.on('close', (code) => {
  if (code !== 0) {
    console.error(`❌ Cliente frontend cerró con código ${code}`);
  }
});