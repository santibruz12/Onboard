import toast from 'react-hot-toast'
import { useAuthStore } from '../stores/authStore'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

interface ApiError {
  error: string
  codigo: string
  errores?: Array<{
    campo: string
    mensaje: string
  }>
}

class ApiClient {
  private getHeaders(): HeadersInit {
    const { token } = useAuthStore.getState()
    const headers: HeadersInit = {
      'Content-Type': 'application/json'
    }
    
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
    
    return headers
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    const contentType = response.headers.get('content-type')
    const isJson = contentType?.includes('application/json')
    
    const data = isJson ? await response.json() : await response.text()
    
    if (!response.ok) {
      const errorData = isJson ? data as ApiError : { error: data, codigo: 'UNKNOWN_ERROR' }
      
      // Manejar errores de autenticación
      if (response.status === 401) {
        useAuthStore.getState().logout()
        toast.error('Su sesión ha expirado. Por favor, inicie sesión nuevamente.')
        return Promise.reject(errorData)
      }
      
      // Manejar otros errores
      if (errorData.errores?.length) {
        errorData.errores.forEach(error => {
          toast.error(`${error.campo}: ${error.mensaje}`)
        })
      } else {
        toast.error(errorData.error || 'Error desconocido')
      }
      
      return Promise.reject(errorData)
    }
    
    return data
  }

  async get<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'GET',
      headers: this.getHeaders()
    })
    
    return this.handleResponse<T>(response)
  }

  async post<T>(endpoint: string, body?: any): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: body ? JSON.stringify(body) : undefined
    })
    
    return this.handleResponse<T>(response)
  }

  async put<T>(endpoint: string, body?: any): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: body ? JSON.stringify(body) : undefined
    })
    
    return this.handleResponse<T>(response)
  }

  async delete<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'DELETE',
      headers: this.getHeaders()
    })
    
    return this.handleResponse<T>(response)
  }
}

export const apiClient = new ApiClient()

// Tipos de respuesta de la API
export interface LoginResponse {
  usuario: {
    id: string
    cedula: string
    rol: string
    estaActivo: boolean
  }
  token: string
  expiraEn: string
}

export interface EmpleadosResponse {
  empleados: any[]
  total: number
}

export interface ContratosResponse {
  contratos: any[]
  total: number
}

export interface MetricasResponse {
  metricas: {
    empleados: {
      total: number
      activos: number
      inactivos: number
    }
    contratos: {
      total: number
      activos: number
      vencenEn30Dias: number
    }
    periodosPrueba: {
      total: number
      activos: number
      pendientesEvaluacion: number
    }
  }
}

// Hooks de datos usando React Query
export const queryKeys = {
  empleados: ['empleados'] as const,
  empleado: (id: string) => ['empleados', id] as const,
  contratos: ['contratos'] as const,
  contrato: (id: string) => ['contratos', id] as const,
  gerencias: ['gerencias'] as const,
  departamentos: ['departamentos'] as const,
  cargos: ['cargos'] as const,
  metricas: ['dashboard', 'metricas'] as const
}