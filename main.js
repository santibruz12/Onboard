#!/usr/bin/env node

// Script principal para ejecutar OnBoard HHRR
// Este archivo será usado por Replit como comando de ejecución

console.log('🚀 Iniciando OnBoard HHRR - Sistema de Gestión de RRHH');
console.log('📋 Aplicación diseñada para empresas venezolanas');
console.log('');

// Importar y ejecutar el start-dev.js
import('./start-dev.js').catch(error => {
  console.error('❌ Error al iniciar la aplicación:', error);
  process.exit(1);
});