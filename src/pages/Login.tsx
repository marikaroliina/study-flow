import { Link } from "react-router-dom";
import {useState} from 'react';
import studyBg from '../assets/study-bg.png';
import { useNavigate } from "react-router-dom";

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if(!email || !password) {
            setError('Täytä kaikki kentät');
            return;
        }

        setError('');

        // Handle login logic here

        console.log({email, password});

        navigate("/");
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden flex w-full max-w-5xl">

            {/* Left side*/}
            
           <div
                className="w-2/5 flex flex-col justify-center p-10 text-white bg-cover bg-center"
                style={{
                    backgroundImage: `url(${studyBg})`,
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

            <div className="w-full md:w-3/5 p-10">
                <h2 className="text-3xl font-bold mb-6">Tervetuloa takaisin!</h2>

                <p className="text-slate-600 mb-8">
                    Kirjaudu sisään jatkaaksesi.
                </p>

                {error && (
                    <p className="text-red-600 mb-4">{error}</p>
                )}


                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block mb-2 font-medium">Sähköposti</label>

                    <input
                        type="email"
                        placeholder="esimerkki@oamk.fi"
                        className="w-full border rounded-lg p-3"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    </div>

                <div className="mb-6">
                    <label className="block mb-2 font-medium">Salasana</label>

                    <input
                        type="password"
                        placeholder="Vähintään 8 merkkiä"
                        className="w-full border rounded-lg p-3"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                <div className="flex justify-between items-center mb-6 text-sm"
                >
                    <label className="flex items-center gap-2">
                        <input type="checkbox"/>
                        Muista minut
                    </label>

                    <a href="#" className="text-blue-600 hover:underline">
                        Unohtuiko salasana?
                    </a>
                </div>

                <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg"
                >
                    Kirjaudu sisään
                </button>
                
                <p className="text-center mt-6 ">
                    Eikö sinulla ole tiliä?{" "}

                   <Link
                    to="/register" className="text-blue-600 hover:underline">
                        Rekisteröidy
                   </Link>
                    
                </p>
                </form>
            </div>
            </div>
        </div>
    );
}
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
