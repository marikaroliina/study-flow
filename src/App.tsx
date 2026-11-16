import { useState } from 'react'
import { useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'

function App() {
  const { user, loading } = useAuth()
  const [showRegister, setShowRegister] = useState(false)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <p className="text-slate-600">Loading...</p>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="relative min-h-screen">
        {showRegister ? <Register /> : <Login />}

        <p className="absolute bottom-6 left-0 right-0 z-10 text-center">
          {showRegister
            ? 'Onko sinulla jo käyttäjätili? '
            : 'Eikö sinulla ole vielä käyttäjätiliä? '}

          <button
            onClick={() => setShowRegister(!showRegister)}
            className="text-indigo-700 font-semibold hover:underline"
          >
            {showRegister ? 'Kirjaudu sisään' : 'Rekisteröidy'}
          </button>
        </p>
      </div>
    )
  }

  return <Dashboard />
}

export default App