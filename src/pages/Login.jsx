import { useState } from 'react'

const API_URL = 'https://study-planner-backend-e63b.onrender.com'

function Login({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const endpoint = isRegister ? '/api/register' : '/api/login'
    const body = isRegister ? form : { email: form.email, password: form.password }

    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Алдаа гарлаа')
        setLoading(false)
        return
      }

      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      onLogin(data.user)
    } catch (err) {
      setError('Сервертэй холбогдож чадсангүй')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
      <div className="relative w-full max-w-3xl h-[480px] bg-gray-900 border-2 border-cyan-400 rounded-2xl shadow-[0_0_40px_rgba(34,211,238,0.4)] overflow-hidden">

        {/* SLIDING DIAGONAL PANEL */}
        <div
          className="absolute top-0 h-full w-1/2 transition-all duration-700 ease-in-out z-20 flex items-center justify-center p-8"
          style={{
            left: isRegister ? '0%' : '50%',
            background: 'linear-gradient(135deg, #22d3ee 0%, #0891b2 60%, #0f172a 100%)',
            clipPath: isRegister
              ? 'polygon(0 0, 100% 0, 70% 100%, 0% 100%)'
              : 'polygon(30% 0, 100% 0, 100% 100%, 0% 100%)'
          }}
        >
          <div className="text-white text-center">
            <h2 className="text-2xl font-bold mb-3">{isRegister ? 'WELCOME!' : 'WELCOME BACK!'}</h2>
            <p className="text-sm opacity-90 mb-6">
              {isRegister
                ? 'Бид таныг угтахдаа таатай байна. Тусламж хэрэгтэй бол бидэнтэй холбогдоорой.'
                : 'Бид таныг дахин харахдаа баяртай байна! Тусламж хэрэгтэй бол бидэнтэй холбогдоорой.'}
            </p>
            <button
              type="button"
              onClick={() => { setIsRegister(!isRegister); setError('') }}
              className="border-2 border-white text-white px-6 py-2 rounded-full text-sm font-medium hover:bg-white hover:text-cyan-700 transition-all"
            >
              {isRegister ? 'Нэвтрэх' : 'Бүртгүүлэх'}
            </button>
          </div>
        </div>

        {/* LOGIN FORM */}
        <div
          className={`absolute top-0 h-full w-1/2 flex flex-col justify-center px-10 transition-all duration-700 ease-in-out ${
            isRegister ? 'opacity-0 pointer-events-none -translate-x-4' : 'opacity-100'
          }`}
          style={{ left: '0%' }}
        >
          <h1 className="text-2xl font-bold text-white mb-6">Нэвтрэх</h1>
          <form onSubmit={!isRegister ? handleSubmit : undefined} className="space-y-4">
            <input
              type="email"
              placeholder="Имэйл"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full bg-transparent border-b border-gray-500 text-white placeholder-gray-400 px-1 py-2 outline-none focus:border-cyan-400 transition"
            />
            <input
              type="password"
              placeholder="Нууц үг"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full bg-transparent border-b border-gray-500 text-white placeholder-gray-400 px-1 py-2 outline-none focus:border-cyan-400 transition"
            />
            {!isRegister && error && <p className="text-red-400 text-sm">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-cyan-400 to-cyan-600 text-gray-900 font-bold py-2.5 rounded-full mt-2 hover:shadow-lg hover:shadow-cyan-500/40 transition-all disabled:opacity-50"
            >
              {loading && !isRegister ? '...' : 'Login'}
            </button>
          </form>
        </div>

        {/* SIGN UP FORM */}
        <div
          className={`absolute top-0 h-full w-1/2 flex flex-col justify-center px-10 transition-all duration-700 ease-in-out ${
            !isRegister ? 'opacity-0 pointer-events-none translate-x-4' : 'opacity-100'
          }`}
          style={{ left: '50%' }}
        >
          <h1 className="text-2xl font-bold text-white mb-6">Бүртгүүлэх</h1>
          <form onSubmit={isRegister ? handleSubmit : undefined} className="space-y-3">
            <input
              placeholder="Таны нэр"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full bg-transparent border-b border-gray-500 text-white placeholder-gray-400 px-1 py-2 outline-none focus:border-cyan-400 transition"
            />
            <input
              type="email"
              placeholder="Имэйл"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full bg-transparent border-b border-gray-500 text-white placeholder-gray-400 px-1 py-2 outline-none focus:border-cyan-400 transition"
            />
            <input
              type="password"
              placeholder="Нууц үг"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full bg-transparent border-b border-gray-500 text-white placeholder-gray-400 px-1 py-2 outline-none focus:border-cyan-400 transition"
            />
            {isRegister && error && <p className="text-red-400 text-sm">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-cyan-400 to-cyan-600 text-gray-900 font-bold py-2.5 rounded-full mt-2 hover:shadow-lg hover:shadow-cyan-500/40 transition-all disabled:opacity-50"
            >
              {loading && isRegister ? '...' : 'Sign up'}
            </button>
          </form>
        </div>

      </div>
    </div>
  )
}

export default Login