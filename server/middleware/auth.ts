import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { storage } from '../storage';

const JWT_SECRET = process.env.JWT_SECRET || 'clave-secreta-desarrollo';

export interface UsuarioAutenticado extends Request {
  usuario?: {
    id: string;
    cedula: string;
    rol: string;
  };
}

export const verificarAutenticacion = async (
  req: UsuarioAutenticado, 
  res: Response, 
  next: NextFunction
) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        error: 'Token de autenticación requerido',
        codigo: 'AUTH_TOKEN_MISSING' 
      });
    }

    const payload = jwt.verify(token, JWT_SECRET) as any;
    const usuario = await storage.obtenerUsuarioPorId(payload.id);
    
    if (!usuario || !usuario.estaActivo) {
      return res.status(401).json({ 
        error: 'Usuario no autorizado',
        codigo: 'AUTH_USER_INVALID' 
      });
    }

    req.usuario = {
      id: usuario.id,
      cedula: usuario.cedula,
      rol: usuario.rol
    };

    // Actualizar último ingreso
    await storage.actualizarUsuario(usuario.id, {
      ultimoIngreso: new Date()
    });

    next();
  } catch (error) {
    return res.status(401).json({ 
      error: 'Token inválido',
      codigo: 'AUTH_TOKEN_INVALID' 
    });
  }
};

export const verificarPermisos = (rolesPermitidos: string[]) => {
  return (req: UsuarioAutenticado, res: Response, next: NextFunction) => {
    if (!req.usuario) {
      return res.status(401).json({ 
        error: 'Usuario no autenticado',
        codigo: 'AUTH_NOT_AUTHENTICATED' 
      });
    }

    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({ 
        error: 'Permisos insuficientes',
        codigo: 'AUTH_INSUFFICIENT_PERMISSIONS',
        rolRequerido: rolesPermitidos,
        rolActual: req.usuario.rol
      });
    }

    next();
  };
};

export const generarToken = (usuario: { id: string; cedula: string; rol: string }): string => {
  return jwt.sign(
    { 
      id: usuario.id, 
      cedula: usuario.cedula, 
      rol: usuario.rol 
    }, 
    JWT_SECRET, 
    { expiresIn: '8h' }
  );
};

export const verificarTokenValido = (token: string): boolean => {
  try {
    jwt.verify(token, JWT_SECRET);
    return true;
  } catch {
    return false;
  }
};