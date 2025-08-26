import { Outlet, Link, useLocation } from 'react-router-dom'
import { 
  Building2, 
  Home, 
  Users, 
  FileText, 
  Settings, 
  LogOut,
  Menu,
  X
} from 'lucide-react'
import { useState } from 'react'
import { useAuthStore } from '../stores/authStore'
import toast from 'react-hot-toast'

const navigationItems = [
  {
    name: 'Dashboard',
    href: '/',
    icon: Home
  },
  {
    name: 'Empleados',
    href: '/empleados',
    icon: Users
  },
  {
    name: 'Contratos',
    href: '/contratos',
    icon: FileText
  },
  {
    name: 'Configuración',
    href: '/configuracion',
    icon: Settings,
    roles: ['admin', 'rrhh']
  }
]

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const { usuario, logout, hasRole } = useAuthStore()

  const handleLogout = () => {
    logout()
    toast.success('Sesión cerrada exitosamente')
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar para móvil */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
          <div className="relative flex flex-col w-full max-w-xs bg-white">
            <div className="absolute top-0 right-0 -mr-12 pt-2">
              <button
                type="button"
                className="ml-1 flex h-10 w-10 items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                onClick={() => setSidebarOpen(false)}
              >
                <X className="h-6 w-6 text-white" />
              </button>
            </div>
            <SidebarContent 
              navigationItems={navigationItems}
              currentPath={location.pathname}
              hasRole={hasRole}
              onLogout={handleLogout}
              usuario={usuario}
            />
          </div>
        </div>
      )}

      {/* Sidebar para desktop */}
      <div className="hidden lg:flex lg:flex-shrink-0">
        <div className="flex w-64 flex-col">
          <SidebarContent 
            navigationItems={navigationItems}
            currentPath={location.pathname}
            hasRole={hasRole}
            onLogout={handleLogout}
            usuario={usuario}
          />
        </div>
      </div>

      {/* Contenido principal */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
              data-testid="button-open-sidebar"
            >
              <Menu className="h-6 w-6 text-gray-600" />
            </button>
            
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-semibold text-gray-900">
                {getPageTitle(location.pathname)}
              </h1>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">
                {usuario?.cedula} ({usuario?.rol})
              </span>
            </div>
          </div>
        </header>

        {/* Contenido de la página */}
        <main className="flex-1 overflow-auto bg-gray-50">
          <div className="p-4 sm:p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

interface SidebarContentProps {
  navigationItems: typeof navigationItems
  currentPath: string
  hasRole: (roles: string[]) => boolean
  onLogout: () => void
  usuario: any
}

function SidebarContent({ navigationItems, currentPath, hasRole, onLogout, usuario }: SidebarContentProps) {
  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-200">
      {/* Logo */}
      <div className="flex items-center h-16 flex-shrink-0 px-4 bg-blue-600">
        <Building2 className="h-8 w-8 text-white" />
        <span className="ml-2 text-xl font-bold text-white">OnBoard HHRR</span>
      </div>

      {/* Navegación */}
      <nav className="flex-1 flex flex-col overflow-y-auto py-4">
        <div className="space-y-1 px-2">
          {navigationItems.map((item) => {
            // Verificar permisos de rol si están definidos
            if (item.roles && !hasRole(item.roles)) {
              return null
            }

            const isActive = currentPath === item.href
            const Icon = item.icon

            return (
              <Link
                key={item.name}
                to={item.href}
                className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors ${
                  isActive
                    ? 'bg-blue-100 text-blue-900'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
                data-testid={`nav-link-${item.name.toLowerCase()}`}
              >
                <Icon
                  className={`mr-3 h-5 w-5 ${
                    isActive ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
                  }`}
                />
                {item.name}
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Usuario y logout */}
      <div className="flex-shrink-0 border-t border-gray-200 p-4">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center">
              <span className="text-sm font-medium text-white">
                {usuario?.cedula?.charAt(0) || 'U'}
              </span>
            </div>
          </div>
          <div className="ml-3 flex-1">
            <p className="text-sm font-medium text-gray-700">{usuario?.cedula}</p>
            <p className="text-xs text-gray-500 capitalize">{usuario?.rol}</p>
          </div>
          <button
            onClick={onLogout}
            className="ml-3 text-gray-400 hover:text-gray-500"
            data-testid="button-logout"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  )
}

function getPageTitle(pathname: string): string {
  switch (pathname) {
    case '/':
      return 'Dashboard'
    case '/empleados':
      return 'Gestión de Empleados'
    case '/contratos':
      return 'Gestión de Contratos'
    case '/configuracion':
      return 'Configuración del Sistema'
    default:
      return 'OnBoard HHRR'
  }
}