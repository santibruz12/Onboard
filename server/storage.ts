import { 
  Usuario, NuevoUsuario, 
  Empleado, NuevoEmpleado,
  Contrato, NuevoContrato,
  Gerencia, NuevaGerencia,
  Departamento, NuevoDepartamento,
  Cargo, NuevoCargo,
  PeriodoPrueba, NuevoPeriodoPrueba
} from '../shared/schema';

export interface IStorage {
  // Usuarios
  obtenerUsuarios(): Promise<Usuario[]>;
  obtenerUsuarioPorId(id: string): Promise<Usuario | null>;
  obtenerUsuarioPorCedula(cedula: string): Promise<Usuario | null>;
  crearUsuario(usuario: NuevoUsuario): Promise<Usuario>;
  actualizarUsuario(id: string, datos: Partial<NuevoUsuario>): Promise<Usuario>;
  eliminarUsuario(id: string): Promise<void>;

  // Empleados
  obtenerEmpleados(): Promise<Empleado[]>;
  obtenerEmpleadoPorId(id: string): Promise<Empleado | null>;
  crearEmpleado(empleado: NuevoEmpleado): Promise<Empleado>;
  actualizarEmpleado(id: string, datos: Partial<NuevoEmpleado>): Promise<Empleado>;
  eliminarEmpleado(id: string): Promise<void>;
  buscarEmpleados(filtros: {
    nombre?: string;
    cedula?: string;
    departamento?: string;
    estado?: boolean;
  }): Promise<Empleado[]>;

  // Contratos
  obtenerContratos(): Promise<Contrato[]>;
  obtenerContratoPorId(id: string): Promise<Contrato | null>;
  obtenerContratosPorEmpleado(empleadoId: string): Promise<Contrato[]>;
  crearContrato(contrato: NuevoContrato): Promise<Contrato>;
  actualizarContrato(id: string, datos: Partial<NuevoContrato>): Promise<Contrato>;
  eliminarContrato(id: string): Promise<void>;

  // Gerencias
  obtenerGerencias(): Promise<Gerencia[]>;
  obtenerGerenciaPorId(id: string): Promise<Gerencia | null>;
  crearGerencia(gerencia: NuevaGerencia): Promise<Gerencia>;
  actualizarGerencia(id: string, datos: Partial<NuevaGerencia>): Promise<Gerencia>;

  // Departamentos
  obtenerDepartamentos(): Promise<Departamento[]>;
  obtenerDepartamentoPorId(id: string): Promise<Departamento | null>;
  obtenerDepartamentosPorGerencia(gerenciaId: string): Promise<Departamento[]>;
  crearDepartamento(departamento: NuevoDepartamento): Promise<Departamento>;
  actualizarDepartamento(id: string, datos: Partial<NuevoDepartamento>): Promise<Departamento>;

  // Cargos
  obtenerCargos(): Promise<Cargo[]>;
  obtenerCargoPorId(id: string): Promise<Cargo | null>;
  obtenerCargosPorDepartamento(departamentoId: string): Promise<Cargo[]>;
  crearCargo(cargo: NuevoCargo): Promise<Cargo>;
  actualizarCargo(id: string, datos: Partial<NuevoCargo>): Promise<Cargo>;

  // Períodos de Prueba
  obtenerPeriodosPrueba(): Promise<PeriodoPrueba[]>;
  obtenerPeriodoPruebaPorId(id: string): Promise<PeriodoPrueba | null>;
  obtenerPeriodosPruebaPorEmpleado(empleadoId: string): Promise<PeriodoPrueba[]>;
  crearPeriodoPrueba(periodo: NuevoPeriodoPrueba): Promise<PeriodoPrueba>;
  actualizarPeriodoPrueba(id: string, datos: Partial<NuevoPeriodoPrueba>): Promise<PeriodoPrueba>;

  // Auditoría
  registrarAuditoria(
    usuarioId: string,
    accion: string,
    tabla: string,
    registroId: string,
    valoresAntiguos?: any,
    valoresNuevos?: any,
    ip?: string,
    userAgent?: string
  ): Promise<void>;
}

// Implementación en memoria para desarrollo
class MemStorage implements IStorage {
  private usuarios: Usuario[] = [];
  private empleados: Empleado[] = [];
  private contratos: Contrato[] = [];
  private gerencias: Gerencia[] = [];
  private departamentos: Departamento[] = [];
  private cargos: Cargo[] = [];
  private periodosPrueba: PeriodoPrueba[] = [];
  private contadorId = 1;

  private generarId(): string {
    return (this.contadorId++).toString();
  }

  private generarFechaActual(): Date {
    return new Date();
  }

  // Usuarios
  async obtenerUsuarios(): Promise<Usuario[]> {
    return [...this.usuarios];
  }

  async obtenerUsuarioPorId(id: string): Promise<Usuario | null> {
    return this.usuarios.find(u => u.id === id) || null;
  }

  async obtenerUsuarioPorCedula(cedula: string): Promise<Usuario | null> {
    return this.usuarios.find(u => u.cedula === cedula) || null;
  }

  async crearUsuario(usuario: NuevoUsuario): Promise<Usuario> {
    const nuevoUsuario: Usuario = {
      ...usuario,
      id: this.generarId(),
      estaActivo: usuario.estaActivo ?? true,
      ultimoIngreso: null,
      fechaCreacion: this.generarFechaActual(),
      fechaActualizacion: this.generarFechaActual()
    };
    this.usuarios.push(nuevoUsuario);
    return nuevoUsuario;
  }

  async actualizarUsuario(id: string, datos: Partial<NuevoUsuario>): Promise<Usuario> {
    const indice = this.usuarios.findIndex(u => u.id === id);
    if (indice === -1) throw new Error('Usuario no encontrado');
    
    this.usuarios[indice] = {
      ...this.usuarios[indice],
      ...datos,
      fechaActualizacion: this.generarFechaActual()
    };
    return this.usuarios[indice];
  }

  async eliminarUsuario(id: string): Promise<void> {
    const indice = this.usuarios.findIndex(u => u.id === id);
    if (indice === -1) throw new Error('Usuario no encontrado');
    this.usuarios.splice(indice, 1);
  }

  // Empleados
  async obtenerEmpleados(): Promise<Empleado[]> {
    return [...this.empleados];
  }

  async obtenerEmpleadoPorId(id: string): Promise<Empleado | null> {
    return this.empleados.find(e => e.id === id) || null;
  }

  async crearEmpleado(empleado: NuevoEmpleado): Promise<Empleado> {
    const nuevoEmpleado: Empleado = {
      ...empleado,
      id: this.generarId(),
      fechaCreacion: this.generarFechaActual(),
      fechaActualizacion: this.generarFechaActual()
    };
    this.empleados.push(nuevoEmpleado);
    return nuevoEmpleado;
  }

  async actualizarEmpleado(id: string, datos: Partial<NuevoEmpleado>): Promise<Empleado> {
    const indice = this.empleados.findIndex(e => e.id === id);
    if (indice === -1) throw new Error('Empleado no encontrado');
    
    this.empleados[indice] = {
      ...this.empleados[indice],
      ...datos,
      fechaActualizacion: this.generarFechaActual()
    };
    return this.empleados[indice];
  }

  async eliminarEmpleado(id: string): Promise<void> {
    const indice = this.empleados.findIndex(e => e.id === id);
    if (indice === -1) throw new Error('Empleado no encontrado');
    this.empleados.splice(indice, 1);
  }

  async buscarEmpleados(filtros: {
    nombre?: string;
    cedula?: string;
    departamento?: string;
    estado?: boolean;
  }): Promise<Empleado[]> {
    return this.empleados.filter(empleado => {
      if (filtros.nombre && !empleado.nombres.toLowerCase().includes(filtros.nombre.toLowerCase()) && 
          !empleado.apellidos.toLowerCase().includes(filtros.nombre.toLowerCase())) {
        return false;
      }
      if (filtros.estado !== undefined && empleado.estaActivo !== filtros.estado) {
        return false;
      }
      return true;
    });
  }

  // Contratos
  async obtenerContratos(): Promise<Contrato[]> {
    return [...this.contratos];
  }

  async obtenerContratoPorId(id: string): Promise<Contrato | null> {
    return this.contratos.find(c => c.id === id) || null;
  }

  async obtenerContratosPorEmpleado(empleadoId: string): Promise<Contrato[]> {
    return this.contratos.filter(c => c.empleadoId === empleadoId);
  }

  async crearContrato(contrato: NuevoContrato): Promise<Contrato> {
    const nuevoContrato: Contrato = {
      ...contrato,
      id: this.generarId(),
      fechaFin: contrato.fechaFin || null,
      clausulasEspeciales: contrato.clausulasEspeciales || null,
      fechaCreacion: this.generarFechaActual()
    };
    this.contratos.push(nuevoContrato);
    return nuevoContrato;
  }

  async actualizarContrato(id: string, datos: Partial<NuevoContrato>): Promise<Contrato> {
    const indice = this.contratos.findIndex(c => c.id === id);
    if (indice === -1) throw new Error('Contrato no encontrado');
    
    this.contratos[indice] = { ...this.contratos[indice], ...datos };
    return this.contratos[indice];
  }

  async eliminarContrato(id: string): Promise<void> {
    const indice = this.contratos.findIndex(c => c.id === id);
    if (indice === -1) throw new Error('Contrato no encontrado');
    this.contratos.splice(indice, 1);
  }

  // Métodos básicos para las demás entidades
  async obtenerGerencias(): Promise<Gerencia[]> { return [...this.gerencias]; }
  async obtenerGerenciaPorId(id: string): Promise<Gerencia | null> { return this.gerencias.find(g => g.id === id) || null; }
  async crearGerencia(gerencia: NuevaGerencia): Promise<Gerencia> {
    const nueva: Gerencia = { 
      ...gerencia, 
      id: this.generarId(), 
      estaActivo: gerencia.estaActivo ?? true,
      descripcion: gerencia.descripcion || null,
      gerenteId: gerencia.gerenteId || null,
      fechaCreacion: this.generarFechaActual() 
    };
    this.gerencias.push(nueva);
    return nueva;
  }
  async actualizarGerencia(id: string, datos: Partial<NuevaGerencia>): Promise<Gerencia> {
    const indice = this.gerencias.findIndex(g => g.id === id);
    if (indice === -1) throw new Error('Gerencia no encontrada');
    this.gerencias[indice] = { ...this.gerencias[indice], ...datos };
    return this.gerencias[indice];
  }

  async obtenerDepartamentos(): Promise<Departamento[]> { return [...this.departamentos]; }
  async obtenerDepartamentoPorId(id: string): Promise<Departamento | null> { return this.departamentos.find(d => d.id === id) || null; }
  async obtenerDepartamentosPorGerencia(gerenciaId: string): Promise<Departamento[]> { return this.departamentos.filter(d => d.gerenciaId === gerenciaId); }
  async crearDepartamento(departamento: NuevoDepartamento): Promise<Departamento> {
    const nuevo: Departamento = { 
      ...departamento, 
      id: this.generarId(), 
      estaActivo: departamento.estaActivo ?? true,
      descripcion: departamento.descripcion || null,
      jefeId: departamento.jefeId || null,
      fechaCreacion: this.generarFechaActual() 
    };
    this.departamentos.push(nuevo);
    return nuevo;
  }
  async actualizarDepartamento(id: string, datos: Partial<NuevoDepartamento>): Promise<Departamento> {
    const indice = this.departamentos.findIndex(d => d.id === id);
    if (indice === -1) throw new Error('Departamento no encontrado');
    this.departamentos[indice] = { ...this.departamentos[indice], ...datos };
    return this.departamentos[indice];
  }

  async obtenerCargos(): Promise<Cargo[]> { return [...this.cargos]; }
  async obtenerCargoPorId(id: string): Promise<Cargo | null> { return this.cargos.find(c => c.id === id) || null; }
  async obtenerCargosPorDepartamento(departamentoId: string): Promise<Cargo[]> { return this.cargos.filter(c => c.departamentoId === departamentoId); }
  async crearCargo(cargo: NuevoCargo): Promise<Cargo> {
    const nuevo: Cargo = { 
      ...cargo, 
      id: this.generarId(), 
      estaActivo: cargo.estaActivo ?? true,
      descripcion: cargo.descripcion || null,
      salarioBase: cargo.salarioBase || null,
      nivelJerarquico: cargo.nivelJerarquico ?? 1,
      requiereSupervision: cargo.requiereSupervision ?? true,
      fechaCreacion: this.generarFechaActual() 
    };
    this.cargos.push(nuevo);
    return nuevo;
  }
  async actualizarCargo(id: string, datos: Partial<NuevoCargo>): Promise<Cargo> {
    const indice = this.cargos.findIndex(c => c.id === id);
    if (indice === -1) throw new Error('Cargo no encontrado');
    this.cargos[indice] = { ...this.cargos[indice], ...datos };
    return this.cargos[indice];
  }

  async obtenerPeriodosPrueba(): Promise<PeriodoPrueba[]> { return [...this.periodosPrueba]; }
  async obtenerPeriodoPruebaPorId(id: string): Promise<PeriodoPrueba | null> { return this.periodosPrueba.find(p => p.id === id) || null; }
  async obtenerPeriodosPruebaPorEmpleado(empleadoId: string): Promise<PeriodoPrueba[]> { return this.periodosPrueba.filter(p => p.empleadoId === empleadoId); }
  async crearPeriodoPrueba(periodo: NuevoPeriodoPrueba): Promise<PeriodoPrueba> {
    const nuevo: PeriodoPrueba = { 
      ...periodo, 
      id: this.generarId(), 
      estado: periodo.estado ?? 'activo',
      fechaEvaluacion: periodo.fechaEvaluacion || null,
      evaluadoPor: periodo.evaluadoPor || null,
      calificacionDesempeno: periodo.calificacionDesempeno || null,
      recomendacionSupervisor: periodo.recomendacionSupervisor || null,
      notasRRHH: periodo.notasRRHH || null,
      aprobado: periodo.aprobado || null,
      fechaCreacion: this.generarFechaActual(), 
      fechaActualizacion: this.generarFechaActual() 
    };
    this.periodosPrueba.push(nuevo);
    return nuevo;
  }
  async actualizarPeriodoPrueba(id: string, datos: Partial<NuevoPeriodoPrueba>): Promise<PeriodoPrueba> {
    const indice = this.periodosPrueba.findIndex(p => p.id === id);
    if (indice === -1) throw new Error('Período de prueba no encontrado');
    this.periodosPrueba[indice] = { ...this.periodosPrueba[indice], ...datos, fechaActualizacion: this.generarFechaActual() };
    return this.periodosPrueba[indice];
  }

  async registrarAuditoria(): Promise<void> {
    // Implementación básica de auditoría para memoria
    console.log('Acción registrada en auditoría');
  }
}

export const storage: IStorage = new MemStorage();