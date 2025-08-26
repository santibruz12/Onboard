import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { storage } from './storage';
import { verificarAutenticacion, verificarPermisos, generarToken, UsuarioAutenticado } from './middleware/auth';
import { 
  validarCuerpoSolicitud, 
  esquemaLoginVenezolano, 
  esquemaEmpleadoVenezolano, 
  esquemaContratoVenezolano 
} from './middleware/validation';
import { 
  esquemaInsertarUsuario, 
  esquemaInsertarEmpleado, 
  esquemaInsertarContrato,
  esquemaInsertarGerencia,
  esquemaInsertarDepartamento,
  esquemaInsertarCargo,
  validarCedulaVenezolana
} from '../shared/schema';

const router = Router();

// Función auxiliar para respuestas de error
const enviarError = (res: any, error: any, statusCode = 500) => {
  console.error('Error en API:', error);
  res.status(statusCode).json({
    error: error.message || 'Error interno del servidor',
    codigo: 'INTERNAL_SERVER_ERROR'
  });
};

// AUTH ROUTES
router.post('/api/auth/login', validarCuerpoSolicitud(esquemaLoginVenezolano), async (req, res) => {
  try {
    const { cedula, contrasena } = req.body;
    
    const usuario = await storage.obtenerUsuarioPorCedula(cedula);
    if (!usuario || !usuario.estaActivo) {
      return res.status(401).json({
        error: 'Credenciales inválidas',
        codigo: 'AUTH_INVALID_CREDENTIALS'
      });
    }

    const contrasenaValida = await bcrypt.compare(contrasena, usuario.contrasena);
    if (!contrasenaValida) {
      return res.status(401).json({
        error: 'Credenciales inválidas',
        codigo: 'AUTH_INVALID_CREDENTIALS'
      });
    }

    const token = generarToken({
      id: usuario.id,
      cedula: usuario.cedula,
      rol: usuario.rol
    });

    await storage.registrarAuditoria(
      usuario.id,
      'LOGIN',
      'usuarios',
      usuario.id,
      null,
      { ultimoIngreso: new Date() },
      req.ip,
      req.get('User-Agent')
    );

    res.json({
      usuario: {
        id: usuario.id,
        cedula: usuario.cedula,
        rol: usuario.rol,
        estaActivo: usuario.estaActivo
      },
      token,
      expiraEn: '8h'
    });

  } catch (error) {
    enviarError(res, error);
  }
});

router.post('/api/auth/register', 
  verificarAutenticacion, 
  verificarPermisos(['admin', 'rrhh']),
  validarCuerpoSolicitud(esquemaInsertarUsuario), 
  async (req: UsuarioAutenticado, res) => {
    try {
      const { cedula, contrasena, rol } = req.body;

      if (!validarCedulaVenezolana(cedula)) {
        return res.status(400).json({
          error: 'Formato de cédula venezolana inválido',
          codigo: 'INVALID_VENEZUELAN_ID'
        });
      }

      const usuarioExistente = await storage.obtenerUsuarioPorCedula(cedula);
      if (usuarioExistente) {
        return res.status(409).json({
          error: 'Ya existe un usuario con esta cédula',
          codigo: 'USER_ALREADY_EXISTS'
        });
      }

      const contrasenaEncriptada = await bcrypt.hash(contrasena, 10);
      const nuevoUsuario = await storage.crearUsuario({
        cedula,
        contrasena: contrasenaEncriptada,
        rol: rol || 'empleado',
        estaActivo: true
      });

      await storage.registrarAuditoria(
        req.usuario!.id,
        'CREATE',
        'usuarios',
        nuevoUsuario.id,
        null,
        nuevoUsuario,
        req.ip,
        req.get('User-Agent')
      );

      res.status(201).json({
        usuario: {
          id: nuevoUsuario.id,
          cedula: nuevoUsuario.cedula,
          rol: nuevoUsuario.rol,
          estaActivo: nuevoUsuario.estaActivo,
          fechaCreacion: nuevoUsuario.fechaCreacion
        }
      });

    } catch (error) {
      enviarError(res, error);
    }
  }
);

// EMPLEADOS ROUTES
router.get('/api/empleados', verificarAutenticacion, async (req: UsuarioAutenticado, res) => {
  try {
    const { nombre, cedula, departamento, estado } = req.query;
    
    let empleados;
    if (nombre || cedula || departamento || estado !== undefined) {
      empleados = await storage.buscarEmpleados({
        nombre: nombre as string,
        cedula: cedula as string,
        departamento: departamento as string,
        estado: estado === 'true'
      });
    } else {
      empleados = await storage.obtenerEmpleados();
    }

    res.json({
      empleados,
      total: empleados.length
    });

  } catch (error) {
    enviarError(res, error);
  }
});

router.get('/api/empleados/:id', verificarAutenticacion, async (req, res) => {
  try {
    const empleado = await storage.obtenerEmpleadoPorId(req.params.id);
    
    if (!empleado) {
      return res.status(404).json({
        error: 'Empleado no encontrado',
        codigo: 'EMPLOYEE_NOT_FOUND'
      });
    }

    res.json({ empleado });

  } catch (error) {
    enviarError(res, error);
  }
});

router.post('/api/empleados', 
  verificarAutenticacion,
  verificarPermisos(['admin', 'rrhh']),
  validarCuerpoSolicitud(esquemaEmpleadoVenezolano),
  async (req: UsuarioAutenticado, res) => {
    try {
      const nuevoEmpleado = await storage.crearEmpleado({
        ...req.body,
        fechaNacimiento: req.body.fechaNacimiento || null,
        telefono: req.body.telefono || null,
        supervisorId: req.body.supervisorId || null,
        salario: req.body.salario || null
      });

      await storage.registrarAuditoria(
        req.usuario!.id,
        'CREATE',
        'empleados',
        nuevoEmpleado.id,
        null,
        nuevoEmpleado,
        req.ip,
        req.get('User-Agent')
      );

      res.status(201).json({ empleado: nuevoEmpleado });

    } catch (error) {
      enviarError(res, error);
    }
  }
);

router.put('/api/empleados/:id', 
  verificarAutenticacion,
  verificarPermisos(['admin', 'rrhh']),
  validarCuerpoSolicitud(esquemaEmpleadoVenezolano.partial()),
  async (req: UsuarioAutenticado, res) => {
    try {
      const empleadoAnterior = await storage.obtenerEmpleadoPorId(req.params.id);
      if (!empleadoAnterior) {
        return res.status(404).json({
          error: 'Empleado no encontrado',
          codigo: 'EMPLOYEE_NOT_FOUND'
        });
      }

      const empleadoActualizado = await storage.actualizarEmpleado(req.params.id, req.body);

      await storage.registrarAuditoria(
        req.usuario!.id,
        'UPDATE',
        'empleados',
        empleadoActualizado.id,
        empleadoAnterior,
        empleadoActualizado,
        req.ip,
        req.get('User-Agent')
      );

      res.json({ empleado: empleadoActualizado });

    } catch (error) {
      enviarError(res, error);
    }
  }
);

// CONTRATOS ROUTES
router.get('/api/contratos', verificarAutenticacion, async (req: UsuarioAutenticado, res) => {
  try {
    const { empleadoId } = req.query;
    
    let contratos;
    if (empleadoId) {
      contratos = await storage.obtenerContratosPorEmpleado(empleadoId as string);
    } else {
      contratos = await storage.obtenerContratos();
    }

    res.json({
      contratos,
      total: contratos.length
    });

  } catch (error) {
    enviarError(res, error);
  }
});

router.get('/api/contratos/:id', verificarAutenticacion, async (req, res) => {
  try {
    const contrato = await storage.obtenerContratoPorId(req.params.id);
    
    if (!contrato) {
      return res.status(404).json({
        error: 'Contrato no encontrado',
        codigo: 'CONTRACT_NOT_FOUND'
      });
    }

    res.json({ contrato });

  } catch (error) {
    enviarError(res, error);
  }
});

router.post('/api/contratos', 
  verificarAutenticacion,
  verificarPermisos(['admin', 'rrhh']),
  validarCuerpoSolicitud(esquemaContratoVenezolano),
  async (req: UsuarioAutenticado, res) => {
    try {
      // Verificar que el empleado existe
      const empleado = await storage.obtenerEmpleadoPorId(req.body.empleadoId);
      if (!empleado) {
        return res.status(404).json({
          error: 'Empleado no encontrado',
          codigo: 'EMPLOYEE_NOT_FOUND'
        });
      }

      const nuevoContrato = await storage.crearContrato({
        ...req.body,
        creadoPor: req.usuario!.id
      });

      await storage.registrarAuditoria(
        req.usuario!.id,
        'CREATE',
        'contratos',
        nuevoContrato.id,
        null,
        nuevoContrato,
        req.ip,
        req.get('User-Agent')
      );

      res.status(201).json({ contrato: nuevoContrato });

    } catch (error) {
      enviarError(res, error);
    }
  }
);

// GERENCIAS ROUTES
router.get('/api/gerencias', verificarAutenticacion, async (req, res) => {
  try {
    const gerencias = await storage.obtenerGerencias();
    res.json({ gerencias });
  } catch (error) {
    enviarError(res, error);
  }
});

router.post('/api/gerencias', 
  verificarAutenticacion,
  verificarPermisos(['admin']),
  validarCuerpoSolicitud(esquemaInsertarGerencia),
  async (req: UsuarioAutenticado, res) => {
    try {
      const nuevaGerencia = await storage.crearGerencia(req.body);

      await storage.registrarAuditoria(
        req.usuario!.id,
        'CREATE',
        'gerencias',
        nuevaGerencia.id,
        null,
        nuevaGerencia,
        req.ip,
        req.get('User-Agent')
      );

      res.status(201).json({ gerencia: nuevaGerencia });
    } catch (error) {
      enviarError(res, error);
    }
  }
);

// DEPARTAMENTOS ROUTES
router.get('/api/departamentos', verificarAutenticacion, async (req, res) => {
  try {
    const { gerenciaId } = req.query;
    let departamentos;
    
    if (gerenciaId) {
      departamentos = await storage.obtenerDepartamentosPorGerencia(gerenciaId as string);
    } else {
      departamentos = await storage.obtenerDepartamentos();
    }
    
    res.json({ departamentos });
  } catch (error) {
    enviarError(res, error);
  }
});

router.post('/api/departamentos', 
  verificarAutenticacion,
  verificarPermisos(['admin', 'rrhh']),
  validarCuerpoSolicitud(esquemaInsertarDepartamento),
  async (req: UsuarioAutenticado, res) => {
    try {
      const nuevoDepartamento = await storage.crearDepartamento(req.body);

      await storage.registrarAuditoria(
        req.usuario!.id,
        'CREATE',
        'departamentos',
        nuevoDepartamento.id,
        null,
        nuevoDepartamento,
        req.ip,
        req.get('User-Agent')
      );

      res.status(201).json({ departamento: nuevoDepartamento });
    } catch (error) {
      enviarError(res, error);
    }
  }
);

// CARGOS ROUTES
router.get('/api/cargos', verificarAutenticacion, async (req, res) => {
  try {
    const { departamentoId } = req.query;
    let cargos;
    
    if (departamentoId) {
      cargos = await storage.obtenerCargosPorDepartamento(departamentoId as string);
    } else {
      cargos = await storage.obtenerCargos();
    }
    
    res.json({ cargos });
  } catch (error) {
    enviarError(res, error);
  }
});

router.post('/api/cargos', 
  verificarAutenticacion,
  verificarPermisos(['admin', 'rrhh']),
  validarCuerpoSolicitud(esquemaInsertarCargo),
  async (req: UsuarioAutenticado, res) => {
    try {
      const nuevoCargo = await storage.crearCargo(req.body);

      await storage.registrarAuditoria(
        req.usuario!.id,
        'CREATE',
        'cargos',
        nuevoCargo.id,
        null,
        nuevoCargo,
        req.ip,
        req.get('User-Agent')
      );

      res.status(201).json({ cargo: nuevoCargo });
    } catch (error) {
      enviarError(res, error);
    }
  }
);

// DASHBOARD ROUTES
router.get('/api/dashboard/metricas', verificarAutenticacion, async (req, res) => {
  try {
    const empleados = await storage.obtenerEmpleados();
    const contratos = await storage.obtenerContratos();
    const periodosPrueba = await storage.obtenerPeriodosPrueba();

    const metricas = {
      empleados: {
        total: empleados.length,
        activos: empleados.filter(e => e.estaActivo).length,
        inactivos: empleados.filter(e => !e.estaActivo).length
      },
      contratos: {
        total: contratos.length,
        activos: contratos.filter(c => c.estado === 'activo').length,
        vencenEn30Dias: contratos.filter(c => {
          if (!c.fechaFin) return false;
          const fechaFin = new Date(c.fechaFin);
          const hoy = new Date();
          const diferenciaDias = Math.ceil((fechaFin.getTime() - hoy.getTime()) / (1000 * 3600 * 24));
          return diferenciaDias <= 30 && diferenciaDias > 0;
        }).length
      },
      periodosPrueba: {
        total: periodosPrueba.length,
        activos: periodosPrueba.filter(p => p.estado === 'activo').length,
        pendientesEvaluacion: periodosPrueba.filter(p => p.estado === 'activo' && !p.fechaEvaluacion).length
      }
    };

    res.json({ metricas });

  } catch (error) {
    enviarError(res, error);
  }
});

export default router;