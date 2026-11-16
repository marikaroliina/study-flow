import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import studyBG from '../assets/study-bg.png'
import { Link } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { useNavigate } from "react-router-dom";

function Login() {
  const { login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const location = useLocation();
  const navigate = useNavigate();

  const successMessage = location.state?.successMessage;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(email, password)
      navigate("/") 
    } catch {
      setError('Kirjautuminen epäonnistui. Tarkista sähköposti ja salasana.')
    } finally {
      setLoading(false)
    }
  }

  return (
    
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">

    <div className="bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row w-full max-w-5xl min-h-[650px]">

      {/* Left side */}
      <div
        className="w-full md:w-2/5 flex flex-col justify-center p-10 text-white bg-cover bg-center min-h-[250px] md:min-h-full"
        style={{
          backgroundImage: `url(${studyBG})`,
        }}
      >
        <h1 className="text-5xl font-bold mb-8">
          Study Flow
        </h1>

        <p className="text-2xl mb-3">
          Organize today.
        </p>

        <p className="text-2xl">
          Achieve tomorrow.
        </p>
      </div>

      {/* Right side */}
      <div className="w-full md:w-3/5 p-8 md:p-10">

        <h2 className="text-3xl font-bold mb-6">
          Tervetuloa takaisin!
        </h2>

        <p className="text-slate-600 mb-8">
          Kirjaudu sisään jatkaaksesi.
        </p>

        {successMessage && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-6">
            {successMessage}
          </div>
        )}

        {error && (
          <p className="text-red-600 mb-4">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="block mb-2 font-medium">
              Sähköposti
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="esimerkki@oamk.fi"
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Salasana
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Salasana"
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div className="flex justify-between items-center text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" className="w-5 h-5" />
              Muista minut
            </label>

            <a
              href="#"
              className="text-blue-600 hover:underline"
            >
              Unohtuiko salasana?
            </a>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-900 text-white rounded-lg p-3 font-semibold hover:bg-indigo-800 disabled:opacity-50"
          >
            {loading
              ? "Kirjaudutaan..."
              : "Kirjaudu sisään"}
          </button>

        </form>

       <p className="text-center mt-6 text-slate-600">
            Eikö sinulla ole vielä käyttäjätiliä?{" "}
        <Link
            to="/register"
            className="text-indigo-700 font-medium hover:underline"
        >
            Rekisteröidy
        </Link>
        </p> 

      </div>

    </div>

  </div>
  )
}

export default Login