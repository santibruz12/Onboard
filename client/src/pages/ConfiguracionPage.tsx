import { useState } from 'react'
import { Settings, Building, Users, Shield, Database } from 'lucide-react'
import { useAuthStore } from '../stores/authStore'

export default function ConfiguracionPage() {
  const [tabActiva, setTabActiva] = useState('general')
  const { hasRole } = useAuthStore()

  const tabs = [
    { id: 'general', label: 'General', icono: Settings },
    { id: 'organizacion', label: 'Organización', icono: Building },
    { id: 'usuarios', label: 'Usuarios', icono: Users, roles: ['admin'] },
    { id: 'seguridad', label: 'Seguridad', icono: Shield, roles: ['admin'] },
    { id: 'sistema', label: 'Sistema', icono: Database, roles: ['admin'] }
  ]

  const tabsPermitidas = tabs.filter(tab => 
    !tab.roles || hasRole(tab.roles)
  )

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Configuración del Sistema</h1>
        <p className="text-gray-600">
          Administre la configuración general y parámetros del sistema
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Navegación de tabs */}
        <div className="lg:w-64">
          <nav className="space-y-1">
            {tabsPermitidas.map((tab) => {
              const Icono = tab.icono
              const esActiva = tabActiva === tab.id
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setTabActiva(tab.id)}
                  className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    esActiva
                      ? 'bg-blue-100 text-blue-700 border-blue-200'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                  data-testid={`tab-${tab.id}`}
                >
                  <Icono className="mr-3 h-5 w-5" />
                  {tab.label}
                </button>
              )
            })}
          </nav>
        </div>

        {/* Contenido de tabs */}
        <div className="flex-1">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            {tabActiva === 'general' && <ConfiguracionGeneral />}
            {tabActiva === 'organizacion' && <ConfiguracionOrganizacion />}
            {tabActiva === 'usuarios' && hasRole(['admin']) && <ConfiguracionUsuarios />}
            {tabActiva === 'seguridad' && hasRole(['admin']) && <ConfiguracionSeguridad />}
            {tabActiva === 'sistema' && hasRole(['admin']) && <ConfiguracionSistema />}
          </div>
        </div>
      </div>
    </div>
  )
}

function ConfiguracionGeneral() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900">Configuración General</h3>
        <p className="text-sm text-gray-600">
          Parámetros básicos del sistema de recursos humanos
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="label">Nombre de la Empresa</label>
          <input
            type="text"
            className="input-field"
            defaultValue="Mi Empresa C.A."
            data-testid="input-nombre-empresa"
          />
        </div>

        <div>
          <label className="label">RIF de la Empresa</label>
          <input
            type="text"
            className="input-field"
            placeholder="J-123456789-0"
            data-testid="input-rif-empresa"
          />
        </div>

        <div>
          <label className="label">Dirección</label>
          <textarea
            className="input-field"
            rows={3}
            placeholder="Dirección completa de la empresa"
            data-testid="textarea-direccion"
          />
        </div>

        <div>
          <label className="label">Teléfono Principal</label>
          <input
            type="text"
            className="input-field"
            placeholder="+58-212-1234567"
            data-testid="input-telefono"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button className="btn-primary" data-testid="button-guardar-general">
          Guardar Configuración
        </button>
      </div>
    </div>
  )
}

function ConfiguracionOrganizacion() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900">Estructura Organizacional</h3>
        <p className="text-sm text-gray-600">
          Gestione gerencias, departamentos y cargos de la empresa
        </p>
      </div>

      <div className="space-y-4">
        <div className="border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-medium text-gray-900">Gerencias</h4>
            <button className="btn-secondary text-sm" data-testid="button-nueva-gerencia">
              + Nueva Gerencia
            </button>
          </div>
          <div className="text-sm text-gray-600">
            2 gerencias configuradas
          </div>
        </div>

        <div className="border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-medium text-gray-900">Departamentos</h4>
            <button className="btn-secondary text-sm" data-testid="button-nuevo-departamento">
              + Nuevo Departamento
            </button>
          </div>
          <div className="text-sm text-gray-600">
            5 departamentos configurados
          </div>
        </div>

        <div className="border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-medium text-gray-900">Cargos</h4>
            <button className="btn-secondary text-sm" data-testid="button-nuevo-cargo">
              + Nuevo Cargo
            </button>
          </div>
          <div className="text-sm text-gray-600">
            12 cargos configurados
          </div>
        </div>
      </div>
    </div>
  )
}

function ConfiguracionUsuarios() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900">Gestión de Usuarios</h3>
        <p className="text-sm text-gray-600">
          Administre usuarios del sistema y sus permisos
        </p>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-sm text-yellow-800">
          Solo los administradores pueden crear, modificar y eliminar usuarios del sistema.
        </p>
      </div>

      <div className="flex justify-between items-center">
        <div>
          <h4 className="font-medium text-gray-900">Usuarios Activos</h4>
          <p className="text-sm text-gray-600">3 usuarios registrados en el sistema</p>
        </div>
        <button className="btn-primary" data-testid="button-nuevo-usuario">
          + Nuevo Usuario
        </button>
      </div>

      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Usuario</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rol</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Último ingreso</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            <tr>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">V-12345678</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">Administrador</td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">Activo</span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Hoy</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

function ConfiguracionSeguridad() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900">Configuración de Seguridad</h3>
        <p className="text-sm text-gray-600">
          Parámetros de seguridad y autenticación del sistema
        </p>
      </div>

      <div className="space-y-4">
        <div className="border border-gray-200 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-2">Políticas de Contraseña</h4>
          <div className="space-y-3">
            <label className="flex items-center">
              <input type="checkbox" className="mr-2" defaultChecked />
              <span className="text-sm">Mínimo 8 caracteres</span>
            </label>
            <label className="flex items-center">
              <input type="checkbox" className="mr-2" defaultChecked />
              <span className="text-sm">Incluir mayúsculas y minúsculas</span>
            </label>
            <label className="flex items-center">
              <input type="checkbox" className="mr-2" />
              <span className="text-sm">Incluir números</span>
            </label>
            <label className="flex items-center">
              <input type="checkbox" className="mr-2" />
              <span className="text-sm">Incluir símbolos especiales</span>
            </label>
          </div>
        </div>

        <div className="border border-gray-200 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-2">Sesiones</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Tiempo de sesión (horas)</label>
              <input
                type="number"
                className="input-field"
                defaultValue={8}
                min={1}
                max={24}
              />
            </div>
            <div>
              <label className="label">Intentos de login fallidos</label>
              <input
                type="number"
                className="input-field"
                defaultValue={3}
                min={1}
                max={10}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button className="btn-primary" data-testid="button-guardar-seguridad">
          Guardar Configuración
        </button>
      </div>
    </div>
  )
}

function ConfiguracionSistema() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900">Configuración del Sistema</h3>
        <p className="text-sm text-gray-600">
          Parámetros técnicos y mantenimiento del sistema
        </p>
      </div>

      <div className="space-y-4">
        <div className="border border-gray-200 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-2">Base de Datos</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Estado:</span>
              <span className="text-green-600">Conectada</span>
            </div>
            <div className="flex justify-between">
              <span>Último backup:</span>
              <span>Hoy, 02:00 AM</span>
            </div>
            <div className="flex justify-between">
              <span>Registros totales:</span>
              <span>1,234</span>
            </div>
          </div>
          <div className="mt-4">
            <button className="btn-secondary text-sm" data-testid="button-backup-manual">
              Crear Backup Manual
            </button>
          </div>
        </div>

        <div className="border border-gray-200 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-2">Logs del Sistema</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Nivel de logging:</span>
              <span>INFO</span>
            </div>
            <div className="flex justify-between">
              <span>Retención:</span>
              <span>30 días</span>
            </div>
          </div>
          <div className="mt-4">
            <button className="btn-secondary text-sm" data-testid="button-ver-logs">
              Ver Logs Recientes
            </button>
          </div>
        </div>

        <div className="border border-gray-200 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-2">Información del Sistema</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Versión:</span>
              <span>1.0.0 MVP</span>
            </div>
            <div className="flex justify-between">
              <span>Entorno:</span>
              <span>Desarrollo</span>
            </div>
            <div className="flex justify-between">
              <span>Última actualización:</span>
              <span>Hoy</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}