import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import { join } from 'path';
import dotenv from 'dotenv';
import routes from './routes';
import { manejarErroresValidacion } from './middleware/validation';

// Configurar variables de entorno
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware de seguridad
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? [process.env.FRONTEND_URL || 'https://onboard-hhrr.replit.app']
    : ['http://localhost:5000', 'http://localhost:3000'],
  credentials: true
}));

app.use(compression());
app.use(morgan('combined'));

// Middleware para parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Middleware para servir archivos estáticos en producción
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(join(__dirname, '../client/dist')));
}

// Rutas de la API
app.use(routes);

// Middleware de manejo de errores
app.use(manejarErroresValidacion);

// Manejo de errores global
app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error no manejado:', error);
  
  res.status(500).json({
    error: 'Error interno del servidor',
    codigo: 'INTERNAL_SERVER_ERROR',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
});

// Ruta catch-all para SPA en producción
if (process.env.NODE_ENV === 'production') {
  app.get('*', (req, res) => {
    res.sendFile(join(__dirname, '../client/dist/index.html'));
  });
}

// Inicialización de datos de prueba en desarrollo
const inicializarDatosPrueba = async () => {
  try {
    const { storage } = await import('./storage');
    const bcrypt = await import('bcryptjs');

    // Crear usuario administrador por defecto
    const adminExistente = await storage.obtenerUsuarioPorCedula('V-12345678');
    if (!adminExistente) {
      console.log('Creando usuario administrador por defecto...');
      
      const contrasenaEncriptada = await bcrypt.hash('admin123', 10);
      await storage.crearUsuario({
        cedula: 'V-12345678',
        contrasena: contrasenaEncriptada,
        rol: 'admin',
        estaActivo: true
      });

      // Crear gerencia de ejemplo
      const gerencia = await storage.crearGerencia({
        nombre: 'Gerencia General',
        descripcion: 'Gerencia principal de la organización',
        estaActivo: true
      });

      // Crear departamento de ejemplo
      const departamento = await storage.crearDepartamento({
        nombre: 'Recursos Humanos',
        descripcion: 'Departamento de gestión de personal',
        gerenciaId: gerencia.id,
        estaActivo: true
      });

      // Crear cargo de ejemplo
      await storage.crearCargo({
        nombre: 'Analista de RRHH',
        descripcion: 'Encargado de gestión de personal',
        departamentoId: departamento.id,
        salarioBase: 800000,
        nivelJerarquico: 2,
        requiereSupervision: true,
        estaActivo: true
      });

      console.log('Datos de prueba creados exitosamente');
      console.log('Usuario admin: V-12345678 / Contraseña: admin123');
    }
  } catch (error) {
    console.error('Error al inicializar datos de prueba:', error);
  }
};

// Iniciar servidor
app.listen(PORT, async () => {
  console.log(`🚀 Servidor OnBoard HHRR ejecutándose en puerto ${PORT}`);
  console.log(`📊 Ambiente: ${process.env.NODE_ENV || 'development'}`);
  
  if (process.env.NODE_ENV !== 'production') {
    await inicializarDatosPrueba();
  }
});

export default app;