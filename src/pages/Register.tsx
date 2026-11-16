import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import StudyBG from '../assets/study-bg.png'
import { Link } from 'react-router-dom'
import { useNavigate } from "react-router-dom";

function Register() {
  const { register } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

   if (!/\S+@\S+\.\S+/.test(email)) {
  setError('Anna kelvollinen sähköpostiosoite.')
  return
  }

  const passwordRegex =
    /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;

  if (!passwordRegex.test(password)) {
    setError(
    'Salasanan tulee sisältää vähintään 8 merkkiä, yhden ison kirjaimen, yhden numeron ja yhden erikoismerkin.'
  )
  return
  }

  if (password !== confirmPassword) {
  setError('Salasanat eivät täsmää.')
  return
  }

    setLoading(true)

    try {
      await register(email, password, 'fi')
      navigate('/login', {
    
       state: {
          successMessage:
      "Rekisteröityminen onnistui. Voit nyt kirjautua sisään.",  
    },
  })
  }  catch {
      setError('Rekisteröityminen epäonnistui. Tarkista tiedot ja yritä uudelleen.')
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
            backgroundImage: `url(${StudyBG})`,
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

          <h2 className="text-3xl font-bold mb-2">
            Luo käyttäjätili
          </h2>

          <p className="text-slate-600 mb-8">
            Rekisteröidy aloittaaksesi.
          </p>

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
                minLength={8}
                placeholder="Vähintään 8 merkkiä"
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Vahvista salasana
              </label>

              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="Kirjoita salasana uudelleen"
                className="w-full border rounded-lg p-3"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-900 hover:bg-indigo-800 text-white p-3 rounded-lg"
            >
              {loading
                ? 'Luodaan tiliä...'
                : 'Rekisteröidy'}
            </button>

            <p className="text-center mt-6 text-slate-600">
              Onko sinulla jo käyttäjätili?{" "}

              <Link
              to="/login"
              className="text-indigo-700 font-medium hover:underline"
              >
              Kirjaudu sisään
              </Link>
              </p>

          </form>

        </div>

      </div>

    </div>
  )
}

export default Register