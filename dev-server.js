#!/usr/bin/env node

/**
 * Script de servidor de desarrollo para OnBoard HHRR
 * Este script maneja el inicio de ambos servicios (backend y frontend)
 * y mantiene el workflow activo para la previsualización en Replit
 */

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🚀 OnBoard HHRR - Sistema de Gestión de RRHH');
console.log('📋 Iniciando aplicación para empresas venezolanas');
console.log('==================================================');

let backendProcess = null;
let frontendProcess = null;

// Función para manejar la finalización limpia
const cleanup = () => {
  console.log('\n🛑 Deteniendo servicios...');
  if (backendProcess) {
    backendProcess.kill('SIGTERM');
  }
  if (frontendProcess) {
    frontendProcess.kill('SIGTERM');
  }
  process.exit(0);
};

// Manejar señales del sistema
process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

// Iniciar servidor backend
console.log('📡 Iniciando servidor backend (puerto 3000)...');
backendProcess = spawn('npx', ['tsx', 'server/index.ts'], {
  cwd: __dirname,
  stdio: 'inherit',
  env: { ...process.env }
});

backendProcess.on('error', (error) => {
  console.error('❌ Error en el backend:', error);
});

// Esperar un momento antes de iniciar el frontend
setTimeout(() => {
  console.log('🌐 Iniciando cliente frontend (puerto 5000)...');
  frontendProcess = spawn('npm', ['run', 'dev'], {
    cwd: join(__dirname, 'client'),
    stdio: 'inherit',
    env: { ...process.env }
  });

  frontendProcess.on('error', (error) => {
    console.error('❌ Error en el frontend:', error);
  });

  // Mostrar información de acceso después de un momento
  setTimeout(() => {
    console.log('\n✅ OnBoard HHRR iniciado correctamente!');
    console.log('🌐 Frontend: http://localhost:5000');
    console.log('📡 Backend API: http://localhost:3000');
    console.log('👤 Admin: V-12345678 / admin123');
    console.log('\n⚡ Aplicación lista para usar en la pestaña de Preview');
  }, 3000);
}, 1000);

// Mantener el proceso vivo
setInterval(() => {
  // Este intervalo mantiene el proceso principal activo
}, 30000);