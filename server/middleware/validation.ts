import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { validarCedulaVenezolana, validarTelefonoVenezolano } from '../../shared/schema';

export const validarCuerpoSolicitud = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const resultado = schema.safeParse(req.body);
      
      if (!resultado.success) {
        const errores = resultado.error.issues.map(error => ({
          campo: error.path.join('.'),
          mensaje: error.message,
          valorRecibido: (error as any).received
        }));

        return res.status(400).json({
          error: 'Datos de entrada inválidos',
          codigo: 'VALIDATION_ERROR',
          errores
        });
      }

      req.body = resultado.data;
      next();
    } catch (error) {
      res.status(500).json({
        error: 'Error interno de validación',
        codigo: 'VALIDATION_INTERNAL_ERROR'
      });
    }
  };
};

// Validaciones específicas para Venezuela
export const esquemaLoginVenezolano = z.object({
  cedula: z.string()
    .min(1, 'La cédula es requerida')
    .refine(validarCedulaVenezolana, 'Formato de cédula venezolana inválido (ej: V-12345678)'),
  contrasena: z.string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
});

export const esquemaEmpleadoVenezolano = z.object({
  usuarioId: z.string().min(1, 'Usuario ID requerido'),
  nombres: z.string()
    .min(1, 'Los nombres son requeridos')
    .max(50, 'Los nombres no pueden exceder 50 caracteres'),
  apellidos: z.string()
    .min(1, 'Los apellidos son requeridos')
    .max(50, 'Los apellidos no pueden exceder 50 caracteres'),
  email: z.string()
    .email('Formato de email inválido')
    .max(150, 'El email no puede exceder 150 caracteres'),
  telefono: z.string()
    .optional()
    .refine((tel) => !tel || validarTelefonoVenezolano(tel), 
            'Formato de teléfono venezolano inválido (ej: +58-212-1234567)'),
  fechaNacimiento: z.string()
    .optional()
    .refine((fecha) => !fecha || !isNaN(Date.parse(fecha)), 
            'Formato de fecha inválido'),
  fechaContratacion: z.string()
    .refine((fecha) => !isNaN(Date.parse(fecha)), 
            'Fecha de contratación requerida y válida'),
  cargoId: z.string().min(1, 'Cargo ID requerido'),
  supervisorId: z.string().optional(),
  salario: z.number()
    .positive('El salario debe ser un número positivo')
    .optional(),
  estaActivo: z.boolean().default(true)
});

export const esquemaContratoVenezolano = z.object({
  empleadoId: z.string().min(1, 'Empleado ID requerido'),
  tipoContrato: z.enum(['indefinido', 'determinado', 'temporal', 'proyecto']),
  fechaInicio: z.string()
    .refine((fecha) => !isNaN(Date.parse(fecha)), 
            'Fecha de inicio requerida y válida'),
  fechaFin: z.string()
    .optional()
    .refine((fecha) => !fecha || !isNaN(Date.parse(fecha)), 
            'Formato de fecha de fin inválido'),
  salario: z.number()
    .positive('El salario debe ser un número positivo'),
  clausulasEspeciales: z.string().optional(),
  estado: z.enum(['activo', 'inactivo', 'suspendido', 'terminado']).default('activo'),
  creadoPor: z.string().min(1, 'Creado por requerido')
}).refine((data) => {
  // Validar que si es contrato determinado o temporal, debe tener fecha de fin
  if (['determinado', 'temporal', 'proyecto'].includes(data.tipoContrato) && !data.fechaFin) {
    return false;
  }
  // Validar que fecha de fin sea posterior a fecha de inicio
  if (data.fechaFin && new Date(data.fechaInicio) >= new Date(data.fechaFin)) {
    return false;
  }
  return true;
}, {
  message: 'Fechas de contrato inválidas o fecha de fin requerida para contratos temporales'
});

export const manejarErroresValidacion = (
  error: any, 
  req: Request, 
  res: Response, 
  next: NextFunction
) => {
  if (error instanceof z.ZodError) {
    const errores = error.issues.map(err => ({
      campo: err.path.join('.'),
      mensaje: err.message
    }));

    return res.status(400).json({
      error: 'Errores de validación',
      codigo: 'VALIDATION_FAILED',
      errores
    });
  }

  next(error);
};