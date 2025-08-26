import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, LogIn, Building2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { apiClient, LoginResponse } from '../lib/api'
import { useAuthStore } from '../stores/authStore'

const loginSchema = z.object({
  cedula: z.string()
    .min(1, 'La cédula es requerida')
    .regex(/^[VE]-?\d{6,8}$/i, 'Formato de cédula inválido (ej: V-12345678)'),
  contrasena: z.string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
})

type LoginForm = z.infer<typeof loginSchema>

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login } = useAuthStore()

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema)
  })

  const onSubmit = async (data: LoginForm) => {
    setLoading(true)
    
    try {
      const response = await apiClient.post<LoginResponse>('/api/auth/login', data)
      
      login(response.usuario, response.token)
      toast.success(`¡Bienvenido de vuelta!`)
      
    } catch (error) {
      // El error ya se maneja en apiClient
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-blue-600 p-3 rounded-full">
              <Building2 className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            OnBoard HHRR
          </h1>
          <p className="text-gray-600">
            Sistema de Gestión de Recursos Humanos
          </p>
        </div>

        {/* Formulario de Login */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Campo Cédula */}
            <div>
              <label htmlFor="cedula" className="label">
                Cédula de Identidad
              </label>
              <input
                {...register('cedula')}
                type="text"
                id="cedula"
                placeholder="V-12345678"
                className={`input-field ${errors.cedula ? 'border-red-500' : ''}`}
                data-testid="input-cedula"
                autoComplete="username"
              />
              {errors.cedula && (
                <p className="error-text" data-testid="error-cedula">
                  {errors.cedula.message}
                </p>
              )}
            </div>

            {/* Campo Contraseña */}
            <div>
              <label htmlFor="contrasena" className="label">
                Contraseña
              </label>
              <div className="relative">
                <input
                  {...register('contrasena')}
                  type={showPassword ? 'text' : 'password'}
                  id="contrasena"
                  placeholder="Ingrese su contraseña"
                  className={`input-field pr-10 ${errors.contrasena ? 'border-red-500' : ''}`}
                  data-testid="input-contrasena"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                  data-testid="button-toggle-password"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {errors.contrasena && (
                <p className="error-text" data-testid="error-contrasena">
                  {errors.contrasena.message}
                </p>
              )}
            </div>

            {/* Botón de Login */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full btn-primary flex items-center justify-center gap-2 ${
                loading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              data-testid="button-login"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Iniciando sesión...
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  Iniciar Sesión
                </>
              )}
            </button>
          </form>

          {/* Información de acceso de prueba */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="text-sm font-medium text-blue-800 mb-2">
              Acceso de Prueba:
            </h4>
            <div className="text-sm text-blue-700">
              <p><strong>Usuario:</strong> V-12345678</p>
              <p><strong>Contraseña:</strong> admin123</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 text-sm text-gray-500">
          <p>© 2025 OnBoard HHRR - Sistema para Venezuela</p>
        </div>
      </div>
    </div>
  )
}