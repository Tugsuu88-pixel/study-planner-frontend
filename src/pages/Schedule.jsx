import { useState, useEffect } from 'react'

const API_URL = 'https://study-planner-backend-e63b.onrender.com'
const DAYS = ['Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба', 'Ням']
const DAYS_MN = ['Ням', 'Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба']

const COLOR_HEX = {
  'bg-blue-500': '#3b82f6',
  'bg-green-500': '#22c55e',
  'bg-purple-500': '#a855f7',
  'bg-pink-500': '#ec4899',
  'bg-yellow-500': '#eab308',
  'bg-red-500': '#ef4444',
}

function getColorHex(bgClass) {
  return COLOR_HEX[bgClass] || '#3b82f6'
}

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

  const todayDayName = DAYS_MN[new Date().getDay()]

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
          className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium shadow-md shadow-blue-500/30 hover:shadow-lg hover:shadow-blue-500/40 transition-all"
        >
          + Хичээл нэмэх
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 mb-6 space-y-3">
          <select
            required
            value={form.subject_id}
            onChange={(e) => setForm({ ...form, subject_id: e.target.value })}
            className="w-full border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          >
            <option value="">Хичээл сонгох</option>
            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select
            value={form.day_of_week}
            onChange={(e) => setForm({ ...form, day_of_week: e.target.value })}
            className="w-full border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          >
            {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <div className="flex gap-3">
            <input
              required
              type="time"
              value={form.start_time}
              onChange={(e) => setForm({ ...form, start_time: e.target.value })}
              className="flex-1 border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            />
            <input
              required
              type="time"
              value={form.end_time}
              onChange={(e) => setForm({ ...form, end_time: e.target.value })}
              className="flex-1 border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            />
          </div>
          <input
            placeholder="Өрөө"
            value={form.room}
            onChange={(e) => setForm({ ...form, room: e.target.value })}
            className="w-full border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
          <button type="submit" className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium shadow-md hover:shadow-lg transition-all">
            Хадгалах
          </button>
        </form>
      )}

      {/* WEEKLY GRID */}
      <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {DAYS.map(day => {
          const isToday = day === todayDayName
          return (
            <div
              key={day}
              className={`rounded-2xl shadow-sm p-3 border transition-all ${
                isToday
                  ? 'bg-gradient-to-b from-blue-50 to-white dark:from-blue-900/30 dark:to-gray-800 border-blue-300 dark:border-blue-700 ring-2 ring-blue-200 dark:ring-blue-800'
                  : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700'
              }`}
            >
              <h3 className={`font-bold text-sm mb-3 pb-2 border-b flex items-center gap-1.5 ${
                isToday
                  ? 'text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800'
                  : 'text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700'
              }`}>
                {day}
                {isToday && <span className="text-xs bg-blue-600 text-white px-1.5 py-0.5 rounded-full">Өнөөдөр</span>}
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
                      className="rounded-xl p-3 shadow-sm hover:shadow-md transition-all duration-200 border border-gray-100 dark:border-gray-600"
                      style={{
                        background: `linear-gradient(135deg, ${getColorHex(subject?.color)}15, ${getColorHex(subject?.color)}05)`
                      }}
                    >
                      <div className="flex items-start gap-2">
                        <div className={`w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0 ${subject?.color || 'bg-blue-500'}`}></div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-gray-800 dark:text-white truncate">{subject?.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            🕐 {c.start_time} - {c.end_time}
                          </p>
                          {c.room && <p className="text-xs text-gray-500 dark:text-gray-400">🏫 {c.room}</p>}
                          <button
                            onClick={() => handleDelete(c.id)}
                            className="text-xs text-red-500 font-medium hover:underline mt-1.5"
                          >
                            Устгах
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Schedule