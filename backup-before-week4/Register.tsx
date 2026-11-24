import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import studyBg from '../assets/study-bg.png'

function Register() {
  const { register } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Salasanat eivät täsmää.')
      return
    }

    if (password.length < 8) {
      setError('Salasanan tulee olla vähintään 8 merkkiä pitkä.')
      return
    }

    setLoading(true)

    try {
      await register(email, password, 'fi')
    } catch {
      setError(
        'Rekisteröityminen epäonnistui. Tarkista tiedot ja yritä uudelleen.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white flex">

      {/* Vasemman puolen taustakuva */}
      <div className="hidden md:block md:w-1/2 relative">
        <img
          src={studyBg}
          alt="Study Flow opiskelunäkymä"
          className="absolute inset-0 w-full h-full object-cover"
        />
      </div>

      {/* Rekisteröitymislomake */}
      <div className="w-full md:w-1/2 min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-md">

          <h1 className="text-4xl font-bold text-indigo-900 mb-3">
            Study Flow
          </h1>

          <h2 className="text-2xl font-semibold text-slate-800 mb-2">
            Luo uusi käyttäjätili
          </h2>

          <p className="text-slate-500 mb-8">
            Aloita opiskelumatkasi Study Flow'n avulla.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Sähköposti */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Sähköposti
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="nimi@example.com"
              />
            </div>

            {/* Salasana */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Salasana
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Vähintään 8 merkkiä"
              />
            </div>

            {/* Salasanan vahvistus */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Vahvista salasana
              </label>

              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
                className="w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Kirjoita salasana uudelleen"
              />
            </div>

            {/* Virheilmoitus */}
            {error && (
              <p className="text-red-600 text-sm" role="alert">
                {error}
              </p>
            )}

            {/* Rekisteröitymispainike */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-900 text-white rounded-lg p-3 font-semibold hover:bg-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {loading ? 'Luodaan tiliä...' : 'Rekisteröidy'}
            </button>

          </form>
        </div>
      </div>
    </div>
  )
}

export default Register