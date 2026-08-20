import { useState, useEffect } from 'react'

const API_URL = 'https://study-planner-backend-e63b.onrender.com'
const COLORS = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500', 'bg-yellow-500', 'bg-red-500']

function Subjects() {
  const [subjects, setSubjects] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', teacher: '', credits: '', color: COLORS[0] })

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  })

  useEffect(() => {
    fetchSubjects()
  }, [])

  const fetchSubjects = async () => {
    const res = await fetch(`${API_URL}/api/subjects`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    })
    const data = await res.json()
    setSubjects(Array.isArray(data) ? data : [])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    await fetch(`${API_URL}/api/subjects`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(form)
    })
    setForm({ name: '', teacher: '', credits: '', color: COLORS[0] })
    setShowForm(false)
    fetchSubjects()
  }

  const handleDelete = async (id) => {
    await fetch(`${API_URL}/api/subjects/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    })
    fetchSubjects()
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Хичээлүүд</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium shadow-md shadow-blue-500/30 hover:shadow-lg hover:shadow-blue-500/40 transition-all"
        >
          + Хичээл нэмэх
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 mb-6 space-y-3">
          <input
            required
            placeholder="Хичээлийн нэр"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
          <input
            placeholder="Багшийн нэр"
            value={form.teacher}
            onChange={(e) => setForm({ ...form, teacher: e.target.value })}
            className="w-full border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
          <input
            type="number"
            placeholder="Кредит"
            value={form.credits}
            onChange={(e) => setForm({ ...form, credits: e.target.value })}
            className="w-full border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
          <div>
  <label className="text-xs text-gray-500 dark:text-gray-400 mb-2 block">Өнгө сонгох</label>
  <div className="flex gap-3">
    {COLORS.map(c => (
      <button
        type="button"
        key={c}
        onClick={() => setForm({ ...form, color: c })}
        className={`relative w-10 h-10 rounded-full ${c} transition-all duration-200 hover:scale-110 flex items-center justify-center ${
          form.color === c ? 'ring-4 ring-offset-2 ring-gray-300 dark:ring-offset-gray-800 dark:ring-gray-500 scale-110' : ''
        }`}
      >
        {form.color === c && <span className="text-white text-lg">✓</span>}
      </button>
    ))}
  </div>
</div>
          <button type="submit" className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium shadow-md hover:shadow-lg transition-all">
            Хадгалах
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {subjects.map(subject => (
          <div key={subject.id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 hover:shadow-lg hover:-translate-y-1 transition-all duration-200">
            <div className={`w-12 h-12 rounded-2xl ${subject.color} mb-3 flex items-center justify-center text-white font-bold text-lg shadow-md`}>
              {subject.name?.charAt(0).toUpperCase()}
            </div>
            <h3 className="font-bold text-gray-800 dark:text-white text-lg">{subject.name}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{subject.teacher}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{subject.credits} кредит</p>
            <button
              onClick={() => handleDelete(subject.id)}
              className="mt-4 text-red-500 text-sm font-medium hover:underline"
            >
              Устгах
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Subjects