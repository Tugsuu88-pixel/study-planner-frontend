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
  try {
    const res = await fetch(`${API_URL}/api/subjects`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(form)
    })
    const data = await res.json()
    alert('Status: ' + res.status + ' | ' + JSON.stringify(data))
    setForm({ name: '', teacher: '', credits: '', color: COLORS[0] })
    setShowForm(false)
    fetchSubjects()
  } catch (err) {
    alert('Fetch error: ' + err.message)
  }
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
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
        >
          + Хичээл нэмэх
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow mb-6 space-y-3">
          <input
            required
            placeholder="Хичээлийн нэр"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2"
          />
          <input
            placeholder="Багшийн нэр"
            value={form.teacher}
            onChange={(e) => setForm({ ...form, teacher: e.target.value })}
            className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2"
          />
          <input
            type="number"
            placeholder="Кредит"
            value={form.credits}
            onChange={(e) => setForm({ ...form, credits: e.target.value })}
            className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2"
          />
          <div className="flex gap-2">
            {COLORS.map(c => (
              <button
                type="button"
                key={c}
                onClick={() => setForm({ ...form, color: c })}
                className={`w-8 h-8 rounded-full ${c} ${form.color === c ? 'ring-2 ring-offset-2 ring-gray-800' : ''}`}
              />
            ))}
          </div>
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
            Хадгалах
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {subjects.map(subject => (
          <div key={subject.id} className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
            <div className={`w-10 h-10 rounded-full ${subject.color} mb-3`}></div>
            <h3 className="font-bold text-gray-800 dark:text-white">{subject.name}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{subject.teacher}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{subject.credits} кредит</p>
            <button
              onClick={() => handleDelete(subject.id)}
              className="mt-3 text-red-500 text-sm hover:underline"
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