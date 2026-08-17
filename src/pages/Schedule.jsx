import { useState, useEffect } from 'react'

const API_URL = 'https://study-planner-backend-e63b.onrender.com'
const DAYS = ['Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба', 'Ням']

function Schedule() {
  const [classes, setClasses] = useState([])
  const [subjects, setSubjects] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ subject_id: '', room: '', day_of_week: 'Даваа', start_time: '', end_time: '' })

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  })
  const authOnly = () => ({ 'Authorization': `Bearer ${localStorage.getItem('token')}` })

  useEffect(() => {
    fetchClasses()
    fetchSubjects()
  }, [])

  const fetchClasses = async () => {
    const res = await fetch(`${API_URL}/api/classes`, { headers: authOnly() })
    const data = await res.json()
    setClasses(Array.isArray(data) ? data : [])
  }

  const fetchSubjects = async () => {
    const res = await fetch(`${API_URL}/api/subjects`, { headers: authOnly() })
    const data = await res.json()
    setSubjects(Array.isArray(data) ? data : [])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    await fetch(`${API_URL}/api/classes`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(form)
    })
    setForm({ subject_id: '', room: '', day_of_week: 'Даваа', start_time: '', end_time: '' })
    setShowForm(false)
    fetchClasses()
  }

  const handleDelete = async (id) => {
    await fetch(`${API_URL}/api/classes/${id}`, { method: 'DELETE', headers: authOnly() })
    fetchClasses()
  }

  const getSubject = (id) => subjects.find(s => s.id === parseInt(id))

  const classesForDay = (day) =>
    classes
      .filter(c => c.day_of_week === day)
      .sort((a, b) => (a.start_time || '').localeCompare(b.start_time || ''))

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Хичээлийн хуваарь</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
        >
          + Хичээл нэмэх
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow mb-6 space-y-3">
          <select
            required
            value={form.subject_id}
            onChange={(e) => setForm({ ...form, subject_id: e.target.value })}
            className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2"
          >
            <option value="">Хичээл сонгох</option>
            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select
            value={form.day_of_week}
            onChange={(e) => setForm({ ...form, day_of_week: e.target.value })}
            className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2"
          >
            {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <div className="flex gap-3">
            <input
              required
              type="time"
              value={form.start_time}
              onChange={(e) => setForm({ ...form, start_time: e.target.value })}
              className="flex-1 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2"
            />
            <input
              required
              type="time"
              value={form.end_time}
              onChange={(e) => setForm({ ...form, end_time: e.target.value })}
              className="flex-1 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2"
            />
          </div>
          <input
            placeholder="Өрөө"
            value={form.room}
            onChange={(e) => setForm({ ...form, room: e.target.value })}
            className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2"
          />
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
            Хадгалах
          </button>
        </form>
      )}

      {/* WEEKLY GRID */}
      <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {DAYS.map(day => (
          <div key={day} className="bg-white dark:bg-gray-800 rounded-xl shadow p-3">
            <h3 className="font-bold text-gray-700 dark:text-gray-200 text-sm mb-3 pb-2 border-b border-gray-200 dark:border-gray-700">
              {day}
            </h3>
            <div className="space-y-2">
              {classesForDay(day).length === 0 && (
                <p className="text-xs text-gray-400 dark:text-gray-500">Хичээл алга</p>
              )}
              {classesForDay(day).map(c => {
                const subject = getSubject(c.subject_id)
                return (
                  <div
                    key={c.id}
                    className={`${subject?.color || 'bg-blue-500'} bg-opacity-10 border-l-4 ${subject?.color || 'border-blue-500'} rounded-lg p-2`}
                    style={{ borderLeftColor: 'currentColor' }}
                  >
                    <p className="text-xs font-bold text-gray-800 dark:text-white">{subject?.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {c.start_time} - {c.end_time}
                    </p>
                    {c.room && <p className="text-xs text-gray-500 dark:text-gray-400">🏫 {c.room}</p>}
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="text-xs text-red-500 hover:underline mt-1"
                    >
                      Устгах
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Schedule