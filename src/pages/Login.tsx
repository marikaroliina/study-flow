import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import heroImage from '../assets/hero.png'

function Login() {
  const { login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(email, password)
    } catch {
      setError('Kirjautuminen epäonnistui. Tarkista sähköposti ja salasana.')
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

      {/* Oikean puolen kirjautuminen */}
      <div className="w-full md:w-1/2 min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-md">

          <h1 className="text-4xl font-bold text-indigo-900 mb-3">
            Study Flow
          </h1>

          <h2 className="text-2xl font-semibold text-slate-800 mb-2">
            Tervetuloa takaisin!
          </h2>

          <p className="text-slate-500 mb-8">
            Kirjaudu sisään jatkaaksesi opiskelua.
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
                className="w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Salasana"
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
              {loading ? 'Kirjaudutaan...' : 'Kirjaudu sisään'}
            </button>

          </form>
        </div>
      </div>
    </div>
  )
}

export default Login