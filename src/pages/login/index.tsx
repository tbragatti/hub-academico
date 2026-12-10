import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'

import { useAuth } from '../../contexts/auth'
import styles from './styles.module.css'

// Login provisório da Fase 0: a lógica é a mesma de antes,
// só o visual saiu. O visual do Redesign v2 entra depois dos componentes (Fase 2).
export function LoginPage() {
  const { isAuthenticated, login } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      await login()
      navigate('/', { replace: true })
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Não foi possível entrar agora.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className={styles.page}>
      <h1>Hub Acadêmico</h1>

      {error && (
        <p role="alert">{error}</p>
      )}

      <form onSubmit={handleLogin}>
        <button disabled={isLoading} type="submit">
          {isLoading ? 'Conectando...' : 'Entrar com Google'}
        </button>
      </form>
    </main>
  )
}
