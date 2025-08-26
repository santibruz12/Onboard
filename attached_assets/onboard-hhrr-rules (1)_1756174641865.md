# 🚀 OnBoard HHRR - Reglas y Estándares de Desarrollo

## 📋 CONTEXTO DEL PROYECTO

**OnBoard HHRR** es una aplicación MVP de gestión de Recursos Humanos para Venezuela, comenzando con **gestión de contratos y empleados**. Será una aplicación desktop-first, moderna, instalable como PWA, con todo el contenido en español.

---

## 🛠️ STACK TECNOLÓGICO ACTUALIZADO

**Frontend:** Next.js 14 + TypeScript + Tailwind CSS + Radix UI v2  
**Backend:** Next.js API Routes + Prisma ORM  
**Base de Datos:** Supabase (PostgreSQL) - Schema en español  
**Autenticación:** Supabase Auth  
**Estado:** TanStack Query + Jotai  
**Formularios:** React Hook Form + Zod  
**Notificaciones:** Sonner  
**Fechas:** date-fns  
**Testing:** Vitest + Playwright  
**PWA:** Next-PWA  
**Plataforma:** Replit

---

## 🏗️ ESTRUCTURA DE PROYECTO

```
onboard-hhrr-mvp/
├── .env.local, .replit, replit.nix
├── next.config.js, package.json, tailwind.config.js
├── prisma/
│   └── schema.prisma (esquema en español)
├── public/
│   └── manifest.json, icons/ (PWA)
├── src/
│   ├── app/ (Next.js App Router)
│   │   ├── (auth)/ (rutas autenticación)
│   │   ├── (dashboard)/empleados/, contratos/
│   │   └── api/empleados/, contratos/
│   ├── componentes/ui/, formularios/, layouts/
│   ├── funcionalidades/empleados/, contratos/, auth/
│   ├── lib/, hooks/, tipos/, stores/
│   └── constantes/
```

---

## 💻 ESTÁNDARES DE CÓDIGO OBLIGATORIOS

### 🎯 NOMENCLATURA (TODO EN ESPAÑOL)
- **Archivos:** kebab-case → `empleado-formulario.tsx`, `contrato-lista.tsx`
- **Componentes:** PascalCase → `FormularioEmpleado`, `ListaContratos`
- **Variables/Funciones:** camelCase → `datosEmpleado`, `crearNuevoContrato`
- **Constantes:** UPPER_SNAKE_CASE → `MAXIMO_EMPLEADOS`, `TIPOS_CONTRATO`
- **Tipos:** PascalCase → `EmpleadoCompleto`, `ContratoActivo`
- **APIs:** RESTful → `/api/empleados`, `/api/empleados/[id]`

### 🏗️ ESTRUCTURA DE COMPONENTES ESTÁNDAR
1. Imports organizados (React, librerías, tipos, componentes)
2. Definición de tipos y schemas Zod
3. Componente principal con PropTypes
4. Estados locales (useState)
5. Queries/mutaciones (TanStack Query)
6. Funciones del componente
7. Renderizado condicional
8. JSX principal
9. Funciones auxiliares al final

### 🔄 ESTRUCTURA API ROUTES OBLIGATORIA
1. Verificar autenticación con Supabase
2. Verificar permisos específicos por acción
3. Validar datos con schemas Zod
4. Ejecutar operación principal
5. Auditar acción realizada
6. Retornar respuesta consistente
7. Manejo de errores con tipos específicos

---

## 🔒 REGLAS DE SEGURIDAD

### 🛡️ AUTENTICACIÓN Y AUTORIZACIÓN
- **Obligatorio:** Verificación de autenticación en cada API route
- **Obligatorio:** Sistema de permisos granulares por módulo
- **Obligatorio:** Protección de rutas con middleware
- **Obligatorio:** Sesiones seguras con rotación automática

### 🔐 PROTECCIÓN DE DATOS
- **Cifrado obligatorio** para cédulas y datos sensibles
- **Validación Zod** en todos los endpoints API
- **Sanitización** de todos los inputs del usuario
- **Headers de seguridad** configurados en middleware
- **Rate limiting** implementado para APIs críticas

### 📊 AUDITORÍA COMPLETA
- **Log obligatorio** de todas las acciones CRUD
- **Tracking** de IP, User-Agent, timestamp
- **Guardado** de datos anteriores y nuevos en cambios
- **Auditoría** de accesos denegados y errores críticos

---

## 🇻🇪 VALIDACIONES VENEZOLANAS OBLIGATORIAS

### 📄 FORMATOS LOCALES
- **Cédula:** V-12345678 o E-12345678 (con validación de rango)
- **RIF:** J-123456789-0 (con validación de dígito verificador)
- **Teléfono:** Códigos de área venezolanos válidos
- **Estados:** Lista completa de 24 estados venezolanos
- **Fechas:** Formato dd/MM/yyyy con locale español

### 📋 TIPOS DE CONTRATO LABORAL
- Tiempo Indeterminado, Tiempo Determinado, Obra Determinada
- Contrato de Aprendizaje, Trabajo Rural, Ocasional, Pasantía
- Modalidades: Presencial, Remoto, Híbrido, Campo

### 💰 MONEDAS Y FORMATOS
- **Bolívares:** VES con formato es-VE
- **Dólares:** USD como moneda alternativa
- **Separadores:** Punto para decimales, coma para miles

---

## ⚡ OPTIMIZACIÓN DE RENDIMIENTO

### 🚀 ESTRATEGIAS OBLIGATORIAS
- **Lazy Loading** para todas las vistas pesadas con Suspense
- **Paginación obligatoria** para listados >20 elementos
- **Queries optimizadas** con select específicos en Prisma
- **Cache inteligente** con TanStack Query (5min stale, 10min gc)
- **Code Splitting** automático con dynamic imports

### 📊 GESTIÓN DE ESTADO EFICIENTE
- **TanStack Query** para estado del servidor (empleados, contratos)
- **Jotai** para estado local reactivo (filtros, UI)
- **React Hook Form** para estados de formularios
- **Zustand** solo si se necesita estado global persistente

---

## 🧪 ESTRATEGIAS DE TESTING

### 🔬 COBERTURA OBLIGATORIA
- **Tests unitarios:** Validadores venezolanos, utilidades, hooks
- **Tests integración:** API routes completas con mocks
- **Tests E2E:** Flujos críticos (crear empleado, firmar contrato)
- **Cobertura mínima:** 80% en funciones críticas

### 🎭 HERRAMIENTAS
- **Vitest** para tests unitarios y de integración
- **Playwright** para tests E2E multiplataforma
- **MSW** para mocking de APIs en tests
- **Testing Library** para tests de componentes React

---

## 🎨 ESTÁNDARES UI/UX

### 🎯 DISEÑO MODERNO DESKTOP-FIRST
- **Interfaz moderna:** Componentes Radix UI v2 personalizados
- **Dark/Light mode** implementado desde el inicio
- **Responsive design** pero optimizado para desktop
- **Animaciones suaves** con Tailwind transitions
- **Estados loading** y feedback visual constante

### 🎨 SISTEMA DE DISEÑO CONSISTENTE
- **Colores:** Paleta primaria azul, éxito verde, error rojo
- **Espaciado:** Sistema de 8px (xs=8px, sm=12px, md=16px, lg=24px, xl=32px)
- **Tipografía:** Escalas claras (xs=12px, sm=14px, base=16px, lg=18px, xl=20px)
- **Componentes:** Input, Button, Select, Modal con variantes estándar

---

## 📱 PWA Y APLICACIÓN INSTALABLE

### 🔧 CONFIGURACIÓN PWA OBLIGATORIA
- **Manifest.json** completo con iconos y metadatos
- **Service Worker** para cache offline básico
- **Instalación nativa** desde navegador habilitada
- **Orientación landscape** preferida para desktop
- **Background/Theme colors** consistentes con diseño

### 📦 OPTIMIZACIONES
- **Cache Strategy** para recursos estáticos
- **Offline fallbacks** para rutas principales
- **Update notifications** cuando hay nueva versión
- **App icons** en múltiples resoluciones (192px, 512px)

---

## 🔍 MONITOREO Y LOGGING

### 📊 SISTEMA DE LOGS CENTRALIZADOS
- **Niveles:** INFO, WARNING, ERROR, CRITICAL
- **Metadata:** Usuario, IP, timestamp, módulo, acción
- **Persistencia:** Logs críticos guardados en BD
- **Consola:** Todos los logs visibles en desarrollo
- **Formato:** JSON estructurado para análisis

### 📈 MÉTRICAS BÁSICAS MVP
- **Empleados:** Total activos, inactivos, período prueba
- **Contratos:** Vencimientos próximos, renovaciones pendientes
- **Actividad:** Usuarios conectados, acciones por día
- **Performance:** Tiempo de respuesta APIs, errores por hora

---

## 🚀 DEPLOYMENT EN REPLIT

### ⚙️ CONFIGURACIÓN REQUERIDA
- **.replit:** Comando run, entrypoint, deployment config
- **replit.nix:** Node.js 18, TypeScript, Prisma dependencies
- **Variables entorno:** DATABASE_URL, Supabase keys, encryption key
- **Build process:** npm run build + npm run start para producción

### 🔧 REPLIT ESPECÍFICO
- **Sin Docker:** Configuración nativa con Nix
- **Hot reload** habilitado en desarrollo
- **Auto-deployment** configurado para branch main
- **Environment secrets** para variables sensibles
- **Custom domain** opcional para producción

---

## 🎯 FUNCIONALIDADES MVP CORE

### 👥 GESTIÓN DE EMPLEADOS
- **CRUD completo** con validaciones venezolanas estrictas
- **Estados:** Activo, Inactivo, Período de Prueba con transiciones
- **Búsqueda avanzada** por nombre, cédula, departamento, cargo
- **Filtros múltiples** con persistencia en URL
- **Auditoría completa** de todos los cambios realizados

### 📄 GESTIÓN DE CONTRATOS
- **CRUD completo** con tipos de contrato venezolanos
- **Validación fechas** sin solapamientos entre contratos
- **Renovaciones automáticas** con alertas de vencimiento
- **Historial completo** por empleado con timeline visual
- **Documentos adjuntos** básicos (PDF upload/download)

### 🔐 AUTENTICACIÓN Y ROLES
- **Login seguro** con Supabase Auth y 2FA opcional
- **Roles básicos:** Admin, RRHH, Supervisor, Empleado (estos ultimos no necesariamente deben tener acceso a la aplicación)
- **Permisos granulares** por módulo (empleados:leer, contratos:escribir)
- **Sesiones seguras** con timeout automático

### 📊 DASHBOARD BÁSICO
- **Widgets esenciales:** Métricas de empleados y contratos
- **Filtros por departamento** y rango de fechas
- **Alertas automáticas:** Contratos por vencer, períodos prueba
- **Exportación PDF** de reportes básicos

---

## 🏁 CRITERIOS DE FINALIZACIÓN MVP

### ✅ FUNCIONALIDADES COMPLETADAS
- [ ] Sistema de autenticación funcional al 100%
- [ ] CRUD empleados con todas las validaciones venezolanas
- [ ] CRUD contratos con tipos locales y validaciones de fechas
- [ ] Dashboard con métricas básicas y filtros funcionales
- [ ] Sistema de auditoría registrando todas las acciones
- [ ] Exportación básica de reportes en PDF

### ✅ CALIDAD Y PERFORMANCE
- [ ] TypeScript estricto sin errores ni warnings
- [ ] Cobertura de tests ≥ 80% en funciones críticas
- [ ] Performance: LCP <2.5s, FID <100ms, CLS <0.1
- [ ] Accesibilidad básica: contraste, navegación por teclado
- [ ] PWA instalable y funcionando offline básico

### ✅ DEPLOYMENT Y PRODUCCIÓN
- [ ] Aplicación desplegada en Replit sin errores
- [ ] Variables de entorno seguras configuradas
- [ ] Base de datos Supabase configurada y migrada
- [ ] Monitoreo básico funcionando (logs y métricas)
- [ ] Documentación técnica básica completada

---

## 📈 ROADMAP POST-MVP

### 📈 ROADMAP POST-MVP
🔄 FASE 2: MÓDULOS DE GESTIÓN AVANZADA

- **Egresos:** Proceso completo de salida, liquidaciones, finiquitos
- **Períodos de Prueba:** Gestión unificada, evaluaciones, feedback supervisor
- **Ascensos y Movimientos:** Promociones, traslados, cambios de cargo
- **Sistema de Reportes:** Analytics avanzados, métricas detalladas, dashboards personalizables

🔄 FASE 3: GESTIÓN DOCUMENTAL

- **Generación de Documentos:** Contratos automáticos, cartas de trabajo, constancias
- **Almacenamiento Seguro:** Repositorio digital de documentos por empleado
- **Templates Legales:** Formatos venezolanos estándar personalizables
- **Firma Digital:** Integración básica para documentos oficiales
- **Historial Documental:** Versionado y auditoría de documentos generados

🔄 FASE 4: MÓDULOS COMPLEMENTARIOS

- **Nómina:** Cálculos salariales venezolanos, prestaciones sociales
- **Vacaciones:** Solicitudes, aprobaciones, calendarios, acumulados
- **Evaluaciones:** Desempeño anual, competencias, planes de mejora
- **Capacitación:** Registro de cursos, certificaciones, planes de desarrollo

🔄 FASE 5: OPTIMIZACIONES FINALES

- **Mobile responsive completo**
- **Notificaciones push PWA**
- **Integración APIs externas (bancos, SENIAT)**
- **Multi-tenancy para múltiples empresas**
- **Business Intelligence avanzado con predicciones**

---

## 🔑 VARIABLES DE ENTORNO REQUERIDAS

```bash
# Base de datos Supabase
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."

# Supabase configuración
NEXT_PUBLIC_SUPABASE_URL="https://..."
NEXT_PUBLIC_SUPABASE_ANON_KEY="..."
SUPABASE_SERVICE_ROLE_KEY="..."

# Cifrado y seguridad
ENCRYPTION_KEY="clave-32-caracteres-minimo"

# Aplicación
NEXT_PUBLIC_APP_URL="https://onboard-hhrr.replit.app"
```

---

## 📝 CONVENCIONES DE COMMITS

**Prefijos obligatorios en español:**
- `feat(modulo):` Nueva funcionalidad
- `fix(modulo):` Corrección de bug
- `refactor(modulo):` Refactorización sin cambios funcionales
- `style(modulo):` Cambios de formato/estilo
- `test(modulo):` Agregar o modificar tests
- `docs(modulo):` Documentación

**Ejemplos:**
```
feat(empleados): implementar validación de cédula venezolana
fix(contratos): corregir solapamiento de fechas
refactor(auth): optimizar verificación de permisos
test(validaciones): agregar tests para RIF venezolano
```

---

## 🎯 PRINCIPIOS DE DESARROLLO

1. **Código Limpio:** Funciones pequeñas, nombres descriptivos, sin duplicación
2. **Español Primero:** Variables, funciones, comentarios, UI todo en español
3. **Performance:** Optimizar desde el diseño, no como parche posterior
4. **Seguridad:** Validar siempre, confiar nunca, auditar todo
5. **Testing:** Escribir tests junto con el código, no después
6. **Responsive:** Desktop-first pero funcional en móviles
7. **Accesibilidad:** Considerar desde el diseño inicial
8. **Documentación:** Código autodocumentado + documentos técnicos

**¡El MVP debe ser una base sólida para el crecimiento modular futuro!**