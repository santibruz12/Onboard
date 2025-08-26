import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  Search, 
  Plus, 
  FileText,
  Calendar,
  Eye,
  Edit,
  AlertTriangle
} from 'lucide-react'
import toast from 'react-hot-toast'
import { apiClient, ContratosResponse, queryKeys } from '../lib/api'
import { useAuthStore } from '../stores/authStore'

interface Contrato {
  id: string
  empleadoId: string
  tipoContrato: 'indefinido' | 'determinado' | 'temporal' | 'proyecto'
  fechaInicio: string
  fechaFin?: string
  salario: number
  clausulasEspeciales?: string
  estado: 'activo' | 'inactivo' | 'suspendido' | 'terminado'
  creadoPor: string
  fechaCreacion: string
}

const TIPOS_CONTRATO = {
  indefinido: 'Tiempo Indefinido',
  determinado: 'Tiempo Determinado',
  temporal: 'Temporal',
  proyecto: 'Por Proyecto'
}

const ESTADOS_CONTRATO = {
  activo: { label: 'Activo', color: 'green' },
  inactivo: { label: 'Inactivo', color: 'gray' },
  suspendido: { label: 'Suspendido', color: 'yellow' },
  terminado: { label: 'Terminado', color: 'red' }
}

export default function ContratosPage() {
  const [busqueda, setBusqueda] = useState('')
  const [filtroTipo, setFiltroTipo] = useState<string>('todos')
  const [filtroEstado, setFiltroEstado] = useState<string>('todos')
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [contratoSeleccionado, setContratoSeleccionado] = useState<Contrato | null>(null)
  
  const { hasRole } = useAuthStore()
  const queryClient = useQueryClient()

  // Query para obtener contratos
  const { 
    data: contratosData, 
    isLoading, 
    error 
  } = useQuery({
    queryKey: [...queryKeys.contratos, busqueda, filtroTipo, filtroEstado],
    queryFn: () => {
      const params = new URLSearchParams()
      if (busqueda) params.append('empleadoId', busqueda)
      
      const query = params.toString() ? `?${params}` : ''
      return apiClient.get<ContratosResponse>(`/api/contratos${query}`)
    }
  })

  const contratos = contratosData?.contratos || []

  // Filtrar contratos en el frontend
  const contratosFiltrados = contratos.filter(contrato => {
    if (filtroTipo !== 'todos' && contrato.tipoContrato !== filtroTipo) return false
    if (filtroEstado !== 'todos' && contrato.estado !== filtroEstado) return false
    return true
  })

  // Calcular contratos próximos a vencer
  const contratosProximosVencer = contratosFiltrados.filter(contrato => {
    if (!contrato.fechaFin || contrato.estado !== 'activo') return false
    
    const fechaFin = new Date(contrato.fechaFin)
    const hoy = new Date()
    const diferenciaDias = Math.ceil((fechaFin.getTime() - hoy.getTime()) / (1000 * 3600 * 24))
    
    return diferenciaDias <= 30 && diferenciaDias > 0
  })

  const getDiasHastaVencimiento = (fechaFin: string): number => {
    const fecha = new Date(fechaFin)
    const hoy = new Date()
    return Math.ceil((fecha.getTime() - hoy.getTime()) / (1000 * 3600 * 24))
  }

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Contratos</h1>
          <p className="text-gray-600">
            {contratosFiltrados.length} contrato(s) encontrado(s)
          </p>
        </div>
        
        {hasRole(['admin', 'rrhh']) && (
          <button
            onClick={() => setMostrarFormulario(true)}
            className="btn-primary flex items-center gap-2"
            data-testid="button-nuevo-contrato"
          >
            <Plus className="h-4 w-4" />
            Nuevo Contrato
          </button>
        )}
      </div>

      {/* Alerta de contratos próximos a vencer */}
      {contratosProximosVencer.length > 0 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertTriangle className="h-5 w-5 text-yellow-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                Contratos Próximos a Vencer
              </h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>
                  {contratosProximosVencer.length} contrato(s) vencen en los próximos 30 días.
                  Revise y gestione las renovaciones necesarias.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Controles de búsqueda y filtros */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Búsqueda */}
          <div>
            <label className="label">Buscar</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="ID de empleado..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="input-field pl-10"
                data-testid="input-buscar-contratos"
              />
            </div>
          </div>

          {/* Filtro por tipo */}
          <div>
            <label className="label">Tipo de Contrato</label>
            <select
              value={filtroTipo}
              onChange={(e) => setFiltroTipo(e.target.value)}
              className="input-field"
              data-testid="select-filtro-tipo"
            >
              <option value="todos">Todos los tipos</option>
              {Object.entries(TIPOS_CONTRATO).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>

          {/* Filtro por estado */}
          <div>
            <label className="label">Estado</label>
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="input-field"
              data-testid="select-filtro-estado"
            >
              <option value="todos">Todos los estados</option>
              {Object.entries(ESTADOS_CONTRATO).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Lista de contratos */}
      <div className="bg-white rounded-lg border border-gray-200">
        {isLoading ? (
          <div className="p-8">
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="flex items-center space-x-4">
                    <div className="rounded-lg bg-gray-200 h-12 w-12"></div>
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
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Error al cargar contratos</h3>
            <p className="text-gray-600">No se pudieron cargar los contratos.</p>
          </div>
        ) : contratosFiltrados.length === 0 ? (
          <div className="p-8 text-center">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hay contratos</h3>
            <p className="text-gray-600">
              {busqueda || filtroTipo !== 'todos' || filtroEstado !== 'todos'
                ? 'No se encontraron contratos con los filtros aplicados.'
                : 'Comience agregando el primer contrato al sistema.'
              }
            </p>
          </div>
        ) : (
          <div className="overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contrato
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tipo & Estado
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Vigencia
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Salario
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {contratosFiltrados.map((contrato) => {
                  const estadoConfig = ESTADOS_CONTRATO[contrato.estado]
                  const diasVencimiento = contrato.fechaFin ? getDiasHastaVencimiento(contrato.fechaFin) : null
                  const proximoVencer = diasVencimiento !== null && diasVencimiento <= 30 && diasVencimiento > 0

                  return (
                    <tr key={contrato.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap" data-testid={`contrato-${contrato.id}`}>
                        <div className="flex items-center">
                          <div className="h-10 w-10 flex-shrink-0">
                            <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                              <FileText className="h-5 w-5 text-blue-600" />
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              Contrato #{contrato.id.substring(0, 8)}
                            </div>
                            <div className="text-sm text-gray-500">
                              Empleado: {contrato.empleadoId.substring(0, 8)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {TIPOS_CONTRATO[contrato.tipoContrato]}
                        </div>
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          estadoConfig.color === 'green' ? 'bg-green-100 text-green-800' :
                          estadoConfig.color === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
                          estadoConfig.color === 'red' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {estadoConfig.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {new Date(contrato.fechaInicio).toLocaleDateString('es-VE')}
                        </div>
                        {contrato.fechaFin ? (
                          <div className={`text-sm ${proximoVencer ? 'text-yellow-600 font-medium' : 'text-gray-500'}`}>
                            Hasta: {new Date(contrato.fechaFin).toLocaleDateString('es-VE')}
                            {proximoVencer && (
                              <div className="flex items-center gap-1">
                                <AlertTriangle className="h-3 w-3" />
                                {diasVencimiento} días
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="text-sm text-gray-500">Indefinido</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {new Intl.NumberFormat('es-VE', { 
                            style: 'currency', 
                            currency: 'VES' 
                          }).format(contrato.salario)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => setContratoSeleccionado(contrato)}
                            className="text-blue-600 hover:text-blue-900"
                            data-testid={`button-ver-contrato-${contrato.id}`}
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          
                          {hasRole(['admin', 'rrhh']) && (
                            <button
                              onClick={() => {
                                setContratoSeleccionado(contrato)
                                setMostrarFormulario(true)
                              }}
                              className="text-gray-600 hover:text-gray-900"
                              data-testid={`button-editar-contrato-${contrato.id}`}
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modales aquí - FormularioContrato y DetalleContrato */}
      {/* Por simplicidad, estos componentes se implementarían en archivos separados */}
    </div>
  )
}