import { useQuery } from '@tanstack/react-query'
import { 
  Users, 
  FileText, 
  Clock, 
  AlertCircle,
  TrendingUp,
  Calendar,
  CheckCircle
} from 'lucide-react'
import { apiClient, MetricasResponse, queryKeys } from '../lib/api'

export default function Dashboard() {
  const { 
    data: metricasData, 
    isLoading, 
    error 
  } = useQuery({
    queryKey: queryKeys.metricas,
    queryFn: () => apiClient.get<MetricasResponse>('/api/dashboard/metricas'),
    refetchInterval: 5 * 60 * 1000 // Refrescar cada 5 minutos
  })

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/3"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="card">
        <div className="text-center py-8">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Error al cargar métricas</h3>
          <p className="text-gray-600">No se pudieron cargar las métricas del dashboard.</p>
        </div>
      </div>
    )
  }

  const metricas = metricasData?.metricas

  if (!metricas) {
    return null
  }

  const tarjetasMetricas = [
    {
      titulo: 'Total Empleados',
      valor: metricas.empleados.total,
      descripcion: `${metricas.empleados.activos} activos, ${metricas.empleados.inactivos} inactivos`,
      icono: Users,
      color: 'blue',
      testId: 'metric-empleados-total'
    },
    {
      titulo: 'Contratos Activos',
      valor: metricas.contratos.activos,
      descripcion: `${metricas.contratos.total} contratos totales`,
      icono: FileText,
      color: 'green',
      testId: 'metric-contratos-activos'
    },
    {
      titulo: 'Vencen en 30 días',
      valor: metricas.contratos.vencenEn30Dias,
      descripcion: 'Contratos próximos a vencer',
      icono: Clock,
      color: 'yellow',
      testId: 'metric-contratos-vencimiento'
    },
    {
      titulo: 'Períodos de Prueba',
      valor: metricas.periodosPrueba.activos,
      descripcion: `${metricas.periodosPrueba.pendientesEvaluacion} pendientes evaluación`,
      icono: CheckCircle,
      color: 'purple',
      testId: 'metric-periodos-prueba'
    }
  ]

  return (
    <div className="space-y-8">
      {/* Encabezado */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard Ejecutivo</h1>
            <p className="text-gray-600 mt-1">
              Resumen general del estado de recursos humanos
            </p>
          </div>
          <div className="flex items-center text-sm text-gray-500">
            <Calendar className="h-4 w-4 mr-1" />
            {new Date().toLocaleDateString('es-VE', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </div>
        </div>
      </div>

      {/* Tarjetas de métricas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {tarjetasMetricas.map((tarjeta) => {
          const Icono = tarjeta.icono
          
          return (
            <div 
              key={tarjeta.titulo} 
              className="card hover:shadow-md transition-shadow duration-200"
              data-testid={tarjeta.testId}
            >
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${getColorClasses(tarjeta.color)}`}>
                  <Icono className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-600">
                    {tarjeta.titulo}
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {tarjeta.valor}
                  </p>
                </div>
              </div>
              <div className="mt-4">
                <p className="text-sm text-gray-500">
                  {tarjeta.descripcion}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Alertas importantes */}
      {(metricas.contratos.vencenEn30Dias > 0 || metricas.periodosPrueba.pendientesEvaluacion > 0) && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-yellow-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                Acciones Requeridas
              </h3>
              <div className="mt-2 text-sm text-yellow-700">
                <ul className="list-disc list-inside space-y-1">
                  {metricas.contratos.vencenEn30Dias > 0 && (
                    <li data-testid="alert-contratos-vencimiento">
                      {metricas.contratos.vencenEn30Dias} contrato(s) vencen en los próximos 30 días
                    </li>
                  )}
                  {metricas.periodosPrueba.pendientesEvaluacion > 0 && (
                    <li data-testid="alert-evaluaciones-pendientes">
                      {metricas.periodosPrueba.pendientesEvaluacion} evaluación(es) de período de prueba pendientes
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Accesos rápidos */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Acciones Rápidas</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button 
            className="btn-primary text-left p-4 h-auto"
            data-testid="quick-action-nuevo-empleado"
          >
            <Users className="h-5 w-5 mb-2" />
            <div>
              <p className="font-medium">Nuevo Empleado</p>
              <p className="text-sm opacity-90">Registrar empleado en el sistema</p>
            </div>
          </button>

          <button 
            className="btn-secondary text-left p-4 h-auto"
            data-testid="quick-action-nuevo-contrato"
          >
            <FileText className="h-5 w-5 mb-2" />
            <div>
              <p className="font-medium">Nuevo Contrato</p>
              <p className="text-sm opacity-90">Crear contrato laboral</p>
            </div>
          </button>

          <button 
            className="bg-purple-100 hover:bg-purple-200 text-purple-800 font-medium py-2 px-4 rounded-lg transition-colors duration-200 text-left p-4 h-auto"
            data-testid="quick-action-reportes"
          >
            <TrendingUp className="h-5 w-5 mb-2" />
            <div>
              <p className="font-medium">Ver Reportes</p>
              <p className="text-sm opacity-90">Analizar métricas detalladas</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}

function getColorClasses(color: string): string {
  const colorMap = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    yellow: 'bg-yellow-500',
    purple: 'bg-purple-500',
    red: 'bg-red-500'
  }
  
  return colorMap[color as keyof typeof colorMap] || 'bg-gray-500'
}