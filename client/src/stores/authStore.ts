import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface Usuario {
  id: string
  cedula: string
  rol: 'admin' | 'rrhh' | 'supervisor' | 'empleado'
  estaActivo: boolean
}

interface AuthState {
  usuario: Usuario | null
  token: string | null
  login: (usuario: Usuario, token: string) => void
  logout: () => void
  isAuthenticated: () => boolean
  hasRole: (roles: string[]) => boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      usuario: null,
      token: null,

      login: (usuario: Usuario, token: string) => {
        set({ usuario, token })
      },

      logout: () => {
        set({ usuario: null, token: null })
        // Limpiar localStorage adicional si es necesario
        localStorage.removeItem('onboard-auth-storage')
      },

      isAuthenticated: () => {
        const { token } = get()
        return !!token
      },

      hasRole: (roles: string[]) => {
        const { usuario } = get()
        return usuario ? roles.includes(usuario.rol) : false
      }
    }),
    {
      name: 'onboard-auth-storage',
      partialize: (state) => ({ 
        usuario: state.usuario, 
        token: state.token 
      })
    }
  )
)