import { useState, useEffect } from 'react'

const API_URL = 'https://study-planner-backend-e63b.onrender.com'

function Exams() {
  const [exams, setExams] = useState([])
  const [subjects, setSubjects] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ subject_id: '', exam_date: '', exam_time: '', room: '', notes: '' })

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  })
  const authOnly = () => ({ 'Authorization': `Bearer ${localStorage.getItem('token')}` })

  useEffect(() => {
    fetchExams()
    fetchSubjects()
  }, [])

  const fetchExams = async () => {
    const res = await fetch(`${API_URL}/api/exams`, { headers: authOnly() })
    const data = await res.json()
    setExams(Array.isArray(data) ? data : [])
  }

  const fetchSubjects = async () => {
    const res = await fetch(`${API_URL}/api/subjects`, { headers: authOnly() })
    const data = await res.json()
    setSubjects(Array.isArray(data) ? data : [])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    await fetch(`${API_URL}/api/exams`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(form)
    })
    setForm({ subject_id: '', exam_date: '', exam_time: '', room: '', notes: '' })
    setShowForm(false)
    fetchExams()
  }

  const handleDelete = async (id) => {
    await fetch(`${API_URL}/api/exams/${id}`, { method: 'DELETE', headers: authOnly() })
    fetchExams()
  }

  const getSubjectName = (id) => {
    const s = subjects.find(s => s.id === parseInt(id))
    return s ? s.name : ''
  }

  const getCountdownInfo = (dateStr, timeStr) => {
    if (!dateStr) return { text: '', color: 'bg-blue-100 text-blue-700' }
    const examDateTime = new Date(`${dateStr}T${timeStr || '00:00'}`)
    const now = new Date()
    const diffMs = examDateTime - now

    if (diffMs < 0) return { text: 'Өнгөрсөн', color: 'bg-gray-100 text-gray-500' }

    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))

    if (days === 0) return { text: `${hours} цагийн дараа`, color: 'bg-red-100 text-red-700 animate-pulse' }
    if (days === 1) return { text: 'Маргааш', color: 'bg-red-100 text-red-700' }
    if (days <= 3) return { text: `${days} өдрийн дараа`, color: 'bg-orange-100 text-orange-700' }
    return { text: `${days} өдөр ${hours} цаг`, color: 'bg-blue-100 text-blue-700' }
  }

  const sortedExams = [...exams].sort((a, b) => {
    const dateA = new Date(`${a.exam_date}T${a.exam_time || '00:00'}`)
    const dateB = new Date(`${b.exam_date}T${b.exam_time || '00:00'}`)
    return dateA - dateB
  })

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Шалгалтууд</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium shadow-md shadow-blue-500/30 hover:shadow-lg hover:shadow-blue-500/40 transition-all"
        >
          + Шалгалт нэмэх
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
          <input
            required
            type="date"
            value={form.exam_date}
            onChange={(e) => setForm({ ...form, exam_date: e.target.value })}
            className="w-full border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
          <input
            type="time"
            value={form.exam_time}
            onChange={(e) => setForm({ ...form, exam_time: e.target.value })}
            className="w-full border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
          <input
            placeholder="Өрөө"
            value={form.room}
            onChange={(e) => setForm({ ...form, room: e.target.value })}
            className="w-full border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
          <textarea
            placeholder="Тэмдэглэл"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
          <button type="submit" className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium shadow-md hover:shadow-lg transition-all">
            Хадгалах
          </button>
        </form>
      )}

      <div className="space-y-3">
        {sortedExams.map(exam => {
          const countdown = getCountdownInfo(exam.exam_date, exam.exam_time)
          return (
            <div key={exam.id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 hover:shadow-md transition-all">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-gray-800 dark:text-white">{getSubjectName(exam.subject_id)}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    📅 {exam.exam_date} {exam.exam_time && `⏰ ${exam.exam_time}`}
                  </p>
                  {exam.room && <p className="text-sm text-gray-500 dark:text-gray-400">🏫 {exam.room}</p>}
                  {exam.notes && <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{exam.notes}</p>}
                </div>
                <div className="text-right">
                  <span className={`inline-block text-xs font-bold px-3 py-1.5 rounded-full ${countdown.color}`}>
                    {countdown.text}
                  </span>
                  <button onClick={() => handleDelete(exam.id)} className="block mt-2 text-red-500 text-sm font-medium hover:underline ml-auto">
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
}

export default Exams