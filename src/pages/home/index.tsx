import { useAuth } from '../../contexts/auth'
import styles from './styles.module.css'

// Home provisória da Fase 0: só confirma que o login funciona.
// O calendário do Redesign v2 entra aqui na Fase 3.
export function HomePage() {
  const { logout, session } = useAuth()

  return (
    <main className={styles.page}>
      <h1>Olá, {session?.user.name ?? session?.user.email}</h1>
      <button type="button" onClick={logout}>
        Sair
      </button>
    </main>
  )
}
