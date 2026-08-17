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
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 w-full max-w-sm">
        <h1 className="text-2xl font-bold text-center text-blue-600 mb-1">Study Planner</h1>
        <p className="text-center text-gray-500 dark:text-gray-400 mb-6">
          {isRegister ? 'Шинэ бүртгэл үүсгэх' : 'Нэвтрэх'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          {isRegister && (
            <input
              required
              placeholder="Таны нэр"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2"
            />
          )}
          <input
            required
            type="email"
            placeholder="Имэйл"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2"
          />
          <input
            required
            type="password"
            placeholder="Нууц үг"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2"
          />

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Уншиж байна...' : (isRegister ? 'Бүртгүүлэх' : 'Нэвтрэх')}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-4">
          {isRegister ? 'Бүртгэлтэй юу?' : 'Бүртгэлгүй юу?'}{' '}
          <button
            onClick={() => { setIsRegister(!isRegister); setError('') }}
            className="text-blue-600 font-medium hover:underline"
          >
            {isRegister ? 'Нэвтрэх' : 'Бүртгүүлэх'}
          </button>
        </p>
      </div>
    </div>
  )
}

export default Login