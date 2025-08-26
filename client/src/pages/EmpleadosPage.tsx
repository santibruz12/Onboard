import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  Search, 
  Plus, 
  Filter, 
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  Users
} from 'lucide-react'
import toast from 'react-hot-toast'
import { apiClient, EmpleadosResponse, queryKeys } from '../lib/api'
import { useAuthStore } from '../stores/authStore'

interface Empleado {
  id: string
  usuarioId: string
  nombres: string
  apellidos: string
  email: string
  telefono?: string
  fechaNacimiento?: string
  fechaContratacion: string
  cargoId: string
  supervisorId?: string
  salario?: number
  estaActivo: boolean
  fechaCreacion: string
  fechaActualizacion: string
}

export default function EmpleadosPage() {
  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState<'todos' | 'activos' | 'inactivos'>('todos')
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [empleadoSeleccionado, setEmpleadoSeleccionado] = useState<Empleado | null>(null)
  
  const { hasRole } = useAuthStore()
  const queryClient = useQueryClient()

  // Query para obtener empleados
  const { 
    data: empleadosData, 
    isLoading, 
    error 
  } = useQuery({
    queryKey: [...queryKeys.empleados, busqueda, filtroEstado],
    queryFn: () => {
      const params = new URLSearchParams()
      if (busqueda) params.append('nombre', busqueda)
      if (filtroEstado !== 'todos') {
        params.append('estado', filtroEstado === 'activos' ? 'true' : 'false')
      }
      
      const query = params.toString() ? `?${params}` : ''
      return apiClient.get<EmpleadosResponse>(`/api/empleados${query}`)
    }
  })

  // Mutation para eliminar empleado
  const eliminarEmpleadoMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/api/empleados/${id}`),
    onSuccess: () => {
      toast.success('Empleado eliminado exitosamente')
      queryClient.invalidateQueries({ queryKey: queryKeys.empleados })
    }
  })

  const handleEliminarEmpleado = async (empleado: Empleado) => {
    if (window.confirm(`¿Está seguro de eliminar al empleado ${empleado.nombres} ${empleado.apellidos}?`)) {
      eliminarEmpleadoMutation.mutate(empleado.id)
    }
  }

  const empleados = empleadosData?.empleados || []

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Empleados</h1>
          <p className="text-gray-600">
            {empleados.length} empleado(s) {filtroEstado !== 'todos' ? filtroEstado : 'total'}
          </p>
        </div>
        
        {hasRole(['admin', 'rrhh']) && (
          <button
            onClick={() => setMostrarFormulario(true)}
            className="btn-primary flex items-center gap-2"
            data-testid="button-nuevo-empleado"
          >
            <Plus className="h-4 w-4" />
            Nuevo Empleado
          </button>
        )}
      </div>

      {/* Controles de búsqueda y filtros */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Búsqueda */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Buscar por nombre o apellido..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="input-field pl-10"
                data-testid="input-buscar-empleados"
              />
            </div>
          </div>

          {/* Filtro por estado */}
          <div className="sm:w-48">
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value as any)}
              className="input-field"
              data-testid="select-filtro-estado"
            >
              <option value="todos">Todos los estados</option>
              <option value="activos">Solo activos</option>
              <option value="inactivos">Solo inactivos</option>
            </select>
          </div>
        </div>
      </div>

      {/* Lista de empleados */}
      <div className="bg-white rounded-lg border border-gray-200">
        {isLoading ? (
          <div className="p-8">
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="flex items-center space-x-4">
                    <div className="rounded-full bg-gray-200 h-10 w-10"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Error al cargar empleados</h3>
            <p className="text-gray-600">No se pudieron cargar los empleados.</p>
          </div>
        ) : empleados.length === 0 ? (
          <div className="p-8 text-center">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hay empleados</h3>
            <p className="text-gray-600">
              {busqueda || filtroEstado !== 'todos' 
                ? 'No se encontraron empleados con los filtros aplicados.'
                : 'Comience agregando el primer empleado al sistema.'
              }
            </p>
          </div>
        ) : (
          <div className="overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Empleado
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contacto
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contratación
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {empleados.map((empleado) => (
                  <tr key={empleado.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap" data-testid={`empleado-${empleado.id}`}>
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0">
                          <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <span className="text-sm font-medium text-blue-600">
                              {empleado.nombres.charAt(0)}{empleado.apellidos.charAt(0)}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {empleado.nombres} {empleado.apellidos}
                          </div>
                          <div className="text-sm text-gray-500">
                            ID: {empleado.id.substring(0, 8)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{empleado.email}</div>
                      {empleado.telefono && (
                        <div className="text-sm text-gray-500">{empleado.telefono}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {new Date(empleado.fechaContratacion).toLocaleDateString('es-VE')}
                      </div>
                      {empleado.salario && (
                        <div className="text-sm text-gray-500">
                          {new Intl.NumberFormat('es-VE', { 
                            style: 'currency', 
                            currency: 'VES' 
                          }).format(empleado.salario)}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        empleado.estaActivo 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {empleado.estaActivo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setEmpleadoSeleccionado(empleado)}
                          className="text-blue-600 hover:text-blue-900"
                          data-testid={`button-ver-empleado-${empleado.id}`}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        
                        {hasRole(['admin', 'rrhh']) && (
                          <>
                            <button
                              onClick={() => {
                                setEmpleadoSeleccionado(empleado)
                                setMostrarFormulario(true)
                              }}
                              className="text-gray-600 hover:text-gray-900"
                              data-testid={`button-editar-empleado-${empleado.id}`}
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleEliminarEmpleado(empleado)}
                              className="text-red-600 hover:text-red-900"
                              data-testid={`button-eliminar-empleado-${empleado.id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modales aquí - FormularioEmpleado y DetalleEmpleado */}
      {/* Por simplicidad, estos componentes se implementarían en archivos separados */}
    </div>
  )
}