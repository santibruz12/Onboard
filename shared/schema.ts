import { pgTable, varchar, text, integer, boolean, timestamp, date, pgEnum } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums en español
export const rolUsuarioEnum = pgEnum("rol_usuario", ["admin", "rrhh", "supervisor", "empleado"]);
export const tipoContratoEnum = pgEnum("tipo_contrato", ["indefinido", "determinado", "temporal", "proyecto"]);
export const estadoContratoEnum = pgEnum("estado_contrato", ["activo", "inactivo", "suspendido", "terminado"]);
export const estadoCandidatoEnum = pgEnum("estado_candidato", ["en_evaluacion", "aprobado", "rechazado", "contratado"]);
export const estadoPeriodoPruebaEnum = pgEnum("estado_periodo_prueba", ["activo", "aprobado", "extension_requerida", "terminado"]);

// Tabla de usuarios
export const usuarios = pgTable("usuarios", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  cedula: varchar("cedula", { length: 12 }).notNull().unique(),
  contrasena: varchar("contrasena", { length: 255 }).notNull(),
  rol: rolUsuarioEnum("rol").notNull().default("empleado"),
  estaActivo: boolean("esta_activo").notNull().default(true),
  ultimoIngreso: timestamp("ultimo_ingreso"),
  fechaCreacion: timestamp("fecha_creacion").notNull().defaultNow(),
  fechaActualizacion: timestamp("fecha_actualizacion").notNull().defaultNow()
});

// Gerencias (Áreas de Gestión)
export const gerencias = pgTable("gerencias", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  nombre: varchar("nombre", { length: 100 }).notNull(),
  descripcion: text("descripcion"),
  gerenteId: varchar("gerente_id").references(() => usuarios.id),
  estaActivo: boolean("esta_activo").notNull().default(true),
  fechaCreacion: timestamp("fecha_creacion").notNull().defaultNow()
});

// Departamentos
export const departamentos = pgTable("departamentos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  nombre: varchar("nombre", { length: 100 }).notNull(),
  descripcion: text("descripcion"),
  gerenciaId: varchar("gerencia_id").notNull().references(() => gerencias.id),
  jefeId: varchar("jefe_id").references(() => usuarios.id),
  estaActivo: boolean("esta_activo").notNull().default(true),
  fechaCreacion: timestamp("fecha_creacion").notNull().defaultNow()
});

// Cargos
export const cargos = pgTable("cargos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  nombre: varchar("nombre", { length: 100 }).notNull(),
  descripcion: text("descripcion"),
  departamentoId: varchar("departamento_id").notNull().references(() => departamentos.id),
  salarioBase: integer("salario_base"),
  nivelJerarquico: integer("nivel_jerarquico").notNull().default(1),
  requiereSupervision: boolean("requiere_supervision").notNull().default(true),
  estaActivo: boolean("esta_activo").notNull().default(true),
  fechaCreacion: timestamp("fecha_creacion").notNull().defaultNow()
});

// Empleados
export const empleados = pgTable("empleados", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  usuarioId: varchar("usuario_id").notNull().references(() => usuarios.id),
  nombres: varchar("nombres", { length: 50 }).notNull(),
  apellidos: varchar("apellidos", { length: 50 }).notNull(),
  email: varchar("email", { length: 150 }).notNull(),
  telefono: varchar("telefono", { length: 20 }),
  fechaNacimiento: date("fecha_nacimiento"),
  fechaContratacion: date("fecha_contratacion").notNull(),
  cargoId: varchar("cargo_id").notNull().references(() => cargos.id),
  supervisorId: varchar("supervisor_id").references(() => empleados.id),
  salario: integer("salario"),
  estaActivo: boolean("esta_activo").notNull().default(true),
  fechaCreacion: timestamp("fecha_creacion").notNull().defaultNow(),
  fechaActualizacion: timestamp("fecha_actualizacion").notNull().defaultNow()
});

// Contratos
export const contratos = pgTable("contratos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  empleadoId: varchar("empleado_id").notNull().references(() => empleados.id),
  tipoContrato: tipoContratoEnum("tipo_contrato").notNull(),
  fechaInicio: date("fecha_inicio").notNull(),
  fechaFin: date("fecha_fin"),
  salario: integer("salario").notNull(),
  clausulasEspeciales: text("clausulas_especiales"),
  estado: estadoContratoEnum("estado").notNull().default("activo"),
  creadoPor: varchar("creado_por").notNull().references(() => usuarios.id),
  fechaCreacion: timestamp("fecha_creacion").notNull().defaultNow()
});

// Períodos de Prueba
export const periodosPrueba = pgTable("periodos_prueba", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  empleadoId: varchar("empleado_id").notNull().references(() => empleados.id),
  fechaInicio: date("fecha_inicio").notNull(),
  fechaFin: date("fecha_fin").notNull(),
  fechaEvaluacion: date("fecha_evaluacion"),
  evaluadoPor: varchar("evaluado_por").references(() => usuarios.id),
  estado: estadoPeriodoPruebaEnum("estado").notNull().default("activo"),
  calificacionDesempeno: integer("calificacion_desempeno"),
  recomendacionSupervisor: text("recomendacion_supervisor"),
  notasRRHH: text("notas_rrhh"),
  aprobado: boolean("aprobado"),
  fechaCreacion: timestamp("fecha_creacion").notNull().defaultNow(),
  fechaActualizacion: timestamp("fecha_actualizacion").notNull().defaultNow()
});

// Registros de Auditoría
export const registrosAuditoria = pgTable("registros_auditoria", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  usuarioId: varchar("usuario_id").notNull().references(() => usuarios.id),
  accion: varchar("accion", { length: 50 }).notNull(),
  nombreTabla: varchar("nombre_tabla", { length: 50 }).notNull(),
  registroId: varchar("registro_id").notNull(),
  valoresAntiguos: text("valores_antiguos"),
  valoresNuevos: text("valores_nuevos"),
  direccionIP: varchar("direccion_ip", { length: 45 }),
  agenteUsuario: text("agente_usuario"),
  fechaCreacion: timestamp("fecha_creacion").notNull().defaultNow()
});

// Esquemas de inserción con Zod
export const esquemaInsertarUsuario = createInsertSchema(usuarios).omit({
  id: true,
  fechaCreacion: true,
  fechaActualizacion: true
});

export const esquemaInsertarEmpleado = createInsertSchema(empleados).omit({
  id: true,
  fechaCreacion: true,
  fechaActualizacion: true
});

export const esquemaInsertarContrato = createInsertSchema(contratos).omit({
  id: true,
  fechaCreacion: true
});

export const esquemaInsertarGerencia = createInsertSchema(gerencias).omit({
  id: true,
  fechaCreacion: true
});

export const esquemaInsertarDepartamento = createInsertSchema(departamentos).omit({
  id: true,
  fechaCreacion: true
});

export const esquemaInsertarCargo = createInsertSchema(cargos).omit({
  id: true,
  fechaCreacion: true
});

export const esquemaInsertarPeriodoPrueba = createInsertSchema(periodosPrueba).omit({
  id: true,
  fechaCreacion: true,
  fechaActualizacion: true
});

// Tipos de TypeScript
export type Usuario = typeof usuarios.$inferSelect;
export type NuevoUsuario = z.infer<typeof esquemaInsertarUsuario>;
export type Empleado = typeof empleados.$inferSelect;
export type NuevoEmpleado = z.infer<typeof esquemaInsertarEmpleado>;
export type Contrato = typeof contratos.$inferSelect;
export type NuevoContrato = z.infer<typeof esquemaInsertarContrato>;
export type Gerencia = typeof gerencias.$inferSelect;
export type NuevaGerencia = z.infer<typeof esquemaInsertarGerencia>;
export type Departamento = typeof departamentos.$inferSelect;
export type NuevoDepartamento = z.infer<typeof esquemaInsertarDepartamento>;
export type Cargo = typeof cargos.$inferSelect;
export type NuevoCargo = z.infer<typeof esquemaInsertarCargo>;
export type PeriodoPrueba = typeof periodosPrueba.$inferSelect;
export type NuevoPeriodoPrueba = z.infer<typeof esquemaInsertarPeriodoPrueba>;

// Validaciones venezolanas
export const validarCedulaVenezolana = (cedula: string): boolean => {
  const regex = /^[VE]-?\d{6,8}$/i;
  return regex.test(cedula);
};

export const validarTelefonoVenezolano = (telefono: string): boolean => {
  const regex = /^(\+58|0)(2\d{2}|4\d{2}|2\d{1})\d{7}$/;
  return regex.test(telefono);
};

// Constantes
export const TIPOS_CONTRATO = {
  indefinido: "Tiempo Indefinido",
  determinado: "Tiempo Determinado", 
  temporal: "Temporal",
  proyecto: "Por Proyecto"
} as const;

export const ESTADOS_VENEZOLANOS = [
  "Amazonas", "Anzoátegui", "Apure", "Aragua", "Barinas", "Bolívar", 
  "Carabobo", "Cojedes", "Delta Amacuro", "Falcón", "Guárico", "Lara",
  "Mérida", "Miranda", "Monagas", "Nueva Esparta", "Portuguesa", "Sucre",
  "Táchira", "Trujillo", "Vargas", "Yaracuy", "Zulia", "Distrito Capital"
] as const;