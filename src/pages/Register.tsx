import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import heroImage from '../assets/hero.png'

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
      setError('Rekisteröityminen epäonnistui. Tarkista tiedot ja yritä uudelleen.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white flex">

      {/* Vasemman puolen kuva */}
      <div className="hidden md:block md:w-1/2 relative">
        <img
          src={heroImage}
          alt="Study Flow opiskelunäkymä"
          className="absolute inset-0 w-full h-full object-cover"
        />
      </div>

      {/* Oikean puolen rekisteröityminen */}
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

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Sähköposti
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="nimi@example.com"
              />
            </div>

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
                className="w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Vähintään 8 merkkiä"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Vahvista salasana
              </label>

              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Kirjoita salasana uudelleen"
              />
            </div>

            {error && (
              <p className="text-red-600 text-sm">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-900 text-white rounded-lg p-3 font-semibold hover:bg-indigo-800 disabled:opacity-50"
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