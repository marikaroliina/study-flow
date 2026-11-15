import { BrowserRouter, Routes, Route } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { useState } from 'react'
import { useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'

function App() {
  const { user, loading, logout } = useAuth()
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

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </BrowserRouter>
  );
    <div className="min-h-screen bg-slate-100">
      {/* Header */}
      <header className="bg-white shadow-sm p-6 flex items-center justify-between">
        <h1 className="text-4xl font-bold text-slate-900">
          Study Flow
        </h1>

        <button
          onClick={logout}
          className="bg-indigo-900 text-white px-5 py-2 rounded-lg hover:bg-indigo-800"
        >
          Kirjaudu ulos
        </button>
      </header>

      <div className="flex">
        {/* Navigation */}
        <aside className="w-64 min-h-screen bg-indigo-900 text-white p-6">
          <nav className="space-y-4">
            <a href="#" className="block hover:text-blue-300">Dashboard</a>
            <a href="#" className="block hover:text-blue-300">My Courses</a>
            <a href="#" className="block hover:text-blue-300">Tasks</a>
            <a href="#" className="block hover:text-blue-300">Statistics</a>
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 p-8">
          <div className="text-center">
            <h2 className="text-3xl font-semibold mb-10">
              Welcome to Study Flow!
            </h2>
          </div>

          {/* Dashboard cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-100 border-l-8 border-blue-700 rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-semibold">My Courses</h2>
              <p className="text-4xl font-bold mt-4">2</p>
            </div>

            <div className="bg-slate-100 border-l-8 border-emerald-700 rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-semibold">My Tasks</h2>
              <p className="text-4xl font-bold mt-4">4</p>
            </div>

            <div className="bg-slate-100 border-l-8 border-amber-600 rounded-xl shadow-sm p-6">
              <h2 className="text-xl font-semibold">Study Time</h2>
              <p className="text-4xl font-bold mt-4">7 h</p>
            </div>

            {/* Deadline & tasks cards */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mt-8">
              {/* Deadline card */}
              <div className="bg-slate-100 border-l-8 border-yellow-400 rounded-xl shadow-sm p-6 min-h-[320px]">
                <h2 className="text-xl font-semibold mb-4">
                  Upcoming Deadlines
                </h2>
                <p className="text-slate-500 italic">
                  No upcoming deadlines
                </p>
              </div>

              {/* Tasks card */}
              <div className="bg-slate-100 border-l-8 border-red-600 rounded-xl shadow-sm p-6 min-h-[320px]">
                <h2 className="text-xl font-semibold mb-4">Tasks</h2>
                <p className="text-slate-500 italic">
                  No tasks yet
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default App