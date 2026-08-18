import { useState, useEffect } from 'react'

const API_URL = 'https://study-planner-backend-e63b.onrender.com'

function Tasks() {
  const [tasks, setTasks] = useState([])
  const [subjects, setSubjects] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', subject_id: '', description: '', deadline: '', priority: 'Medium' })
  const [filterSubject, setFilterSubject] = useState('')
  const [filterPriority, setFilterPriority] = useState('')
  const [filterStatus, setFilterStatus] = useState('')

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  })
  const authOnly = () => ({ 'Authorization': `Bearer ${localStorage.getItem('token')}` })

  useEffect(() => {
    fetchTasks()
    fetchSubjects()
  }, [])

  const fetchTasks = async () => {
    const res = await fetch(`${API_URL}/api/tasks`, { headers: authOnly() })
    const data = await res.json()
    setTasks(Array.isArray(data) ? data : [])
  }

  const fetchSubjects = async () => {
    const res = await fetch(`${API_URL}/api/subjects`, { headers: authOnly() })
    const data = await res.json()
    setSubjects(Array.isArray(data) ? data : [])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    await fetch(`${API_URL}/api/tasks`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(form)
    })
    setForm({ title: '', subject_id: '', description: '', deadline: '', priority: 'Medium' })
    setShowForm(false)
    fetchTasks()
  }

  const toggleComplete = async (task) => {
    await fetch(`${API_URL}/api/tasks/${task.id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ ...task, completed: task.completed ? 0 : 1 })
    })
    fetchTasks()
  }

  const handleDelete = async (id) => {
    await fetch(`${API_URL}/api/tasks/${id}`, { method: 'DELETE', headers: authOnly() })
    fetchTasks()
  }

  const getSubjectName = (id) => {
    const s = subjects.find(s => s.id === parseInt(id))
    return s ? s.name : ''
  }

  const priorityColor = {
    High: 'bg-red-100 text-red-700',
    Medium: 'bg-yellow-100 text-yellow-700',
    Low: 'bg-green-100 text-green-700'
  }

  const getDeadlineInfo = (deadline, completed) => {
    if (!deadline || completed) return null
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const due = new Date(deadline)
    const diffDays = Math.ceil((due - today) / (1000 * 60 * 60 * 24))

    if (diffDays < 0) return { text: 'Хугацаа өнгөрсөн', color: 'text-red-600 dark:text-red-400 font-bold' }
    if (diffDays === 0) return { text: 'Өнөөдөр дуусна', color: 'text-red-600 dark:text-red-400 font-bold' }
    if (diffDays === 1) return { text: 'Маргааш дуусна', color: 'text-orange-600 dark:text-orange-400 font-semibold' }
    if (diffDays <= 3) return { text: `${diffDays} өдрийн дараа`, color: 'text-orange-500 dark:text-orange-400' }
    return { text: `${diffDays} өдрийн дараа`, color: 'text-gray-500 dark:text-gray-400' }
  }

  const filteredTasks = tasks
    .filter(t => !filterSubject || t.subject_id == filterSubject)
    .filter(t => !filterPriority || t.priority === filterPriority)
    .filter(t => {
      if (filterStatus === 'completed') return t.completed
      if (filterStatus === 'pending') return !t.completed
      return true
    })
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Даалгаврууд</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium shadow-md shadow-blue-500/30 hover:shadow-lg hover:shadow-blue-500/40 transition-all"
        >
          + Даалгавар нэмэх
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 mb-6 space-y-3">
          <input
            required
            placeholder="Даалгаврын нэр"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
          <select
            value={form.subject_id}
            onChange={(e) => setForm({ ...form, subject_id: e.target.value })}
            className="w-full border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          >
            <option value="">Хичээл сонгох</option>
            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <textarea
            placeholder="Тайлбар"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
          <input
            type="date"
            value={form.deadline}
            onChange={(e) => setForm({ ...form, deadline: e.target.value })}
            className="w-full border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
          <select
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value })}
            className="w-full border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          >
            <option value="Low">Бага</option>
            <option value="Medium">Дунд</option>
            <option value="High">Өндөр</option>
          </select>
          <button type="submit" className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium shadow-md hover:shadow-lg transition-all">
            Хадгалах
          </button>
        </form>
      )}

      <div className="flex flex-wrap gap-2 mb-4">
        <select value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)} className="border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl px-3 py-1.5 text-sm outline-none">
          <option value="">Бүх хичээл</option>
          {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl px-3 py-1.5 text-sm outline-none">
          <option value="">Бүх priority</option>
          <option value="High">Өндөр</option>
          <option value="Medium">Дунд</option>
          <option value="Low">Бага</option>
        </select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl px-3 py-1.5 text-sm outline-none">
          <option value="">Бүх төлөв</option>
          <option value="pending">Хийгдээгүй</option>
          <option value="completed">Дууссан</option>
        </select>
      </div>

      <div className="space-y-3">
        {filteredTasks.map(task => {
          const deadlineInfo = getDeadlineInfo(task.deadline, task.completed)
          return (
            <div key={task.id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 flex items-start gap-3 hover:shadow-md transition-all">
              <input
                type="checkbox"
                checked={!!task.completed}
                onChange={() => toggleComplete(task)}
                className="mt-1 w-5 h-5 accent-blue-600 cursor-pointer"
              />
              <div className="flex-1">
                <h3 className={`font-bold text-gray-800 dark:text-white ${task.completed ? 'line-through opacity-50' : ''}`}>
                  {task.title}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{getSubjectName(task.subject_id)}</p>
                {task.description && <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{task.description}</p>}
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${priorityColor[task.priority]}`}>{task.priority}</span>
                  {task.deadline && (
                    <span className="text-xs text-gray-500 dark:text-gray-400">📅 {task.deadline}</span>
                  )}
                  {deadlineInfo && (
                    <span className={`text-xs ${deadlineInfo.color}`}>⏰ {deadlineInfo.text}</span>
                  )}
                </div>
              </div>
              <button onClick={() => handleDelete(task.id)} className="text-red-500 text-sm font-medium hover:underline">
                Устгах
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Tasks