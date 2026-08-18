import { useState, useEffect } from 'react'

const API_URL = 'https://study-planner-backend-e63b.onrender.com'
const DAYS_MN = ['Ням', 'Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба']

function Progress() {
  const [tasks, setTasks] = useState([])
  const [sessions, setSessions] = useState([])

  useEffect(() => {
    fetchAll()
  }, [])

  const fetchAll = async () => {
    const token = localStorage.getItem('token')
    const headers = { 'Authorization': `Bearer ${token}` }

    const [t, s] = await Promise.all([
      fetch(`${API_URL}/api/tasks`, { headers }).then(r => r.json()),
      fetch(`${API_URL}/api/study_sessions`, { headers }).then(r => r.json()),
    ])
    setTasks(Array.isArray(t) ? t : [])
    setSessions(Array.isArray(s) ? s : [])
  }

  const today = new Date()
  const todayStr = today.toISOString().split('T')[0]

  const todayMinutes = sessions
    .filter(s => s.date === todayStr)
    .reduce((sum, s) => sum + (s.duration_minutes || 0), 0)

  const weekData = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const dateStr = d.toISOString().split('T')[0]
    const minutes = sessions
      .filter(s => s.date === dateStr)
      .reduce((sum, s) => sum + (s.duration_minutes || 0), 0)
    return { day: DAYS_MN[d.getDay()], dateStr, minutes }
  })

  const weekMinutes = weekData.reduce((sum, d) => sum + d.minutes, 0)
  const maxMinutes = Math.max(...weekData.map(d => d.minutes), 1)

  const completedTasks = tasks.filter(t => t.completed).length
  const totalTasks = tasks.length
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  const totalSessions = sessions.length
  const totalStudyHours = (sessions.reduce((sum, s) => sum + (s.duration_minutes || 0), 0) / 60).toFixed(1)

  const formatMinutes = (mins) => {
    const h = Math.floor(mins / 60)
    const m = mins % 60
    if (h > 0) return `${h}ц ${m}мин`
    return `${m}мин`
  }

  const statCards = [
    { label: 'Өнөөдрийн судалгаа', value: formatMinutes(todayMinutes), icon: '⏱️', gradient: 'from-blue-500 to-blue-600' },
    { label: '7 хоногийн судалгаа', value: formatMinutes(weekMinutes), icon: '📆', gradient: 'from-green-500 to-emerald-600' },
    { label: 'Дуусгасан session', value: totalSessions, icon: '🎯', gradient: 'from-purple-500 to-violet-600' },
    { label: 'Нийт судалсан цаг', value: `${totalStudyHours}ц`, icon: '📚', gradient: 'from-orange-500 to-amber-600' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Явц</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {statCards.map((card, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 hover:shadow-md transition-all">
            <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center text-white text-sm mb-2 shadow-md`}>
              {card.icon}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">{card.label}</p>
            <p className="text-2xl font-bold text-gray-800 dark:text-white">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
          <h2 className="font-bold text-gray-800 dark:text-white mb-4">7 хоногийн судалгааны цаг</h2>
          <div className="flex items-end justify-between h-40 gap-2">
            {weekData.map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-xs text-gray-500 dark:text-gray-400">{d.minutes > 0 ? `${d.minutes}м` : ''}</span>
                <div
                  className="w-full bg-gradient-to-t from-blue-600 to-indigo-500 rounded-t transition-all"
                  style={{ height: `${(d.minutes / maxMinutes) * 100}px`, minHeight: d.minutes > 0 ? '6px' : '2px' }}
                ></div>
                <span className="text-xs text-gray-500 dark:text-gray-400">{d.day}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
          <h2 className="font-bold text-gray-800 dark:text-white mb-4">Даалгаврын явц</h2>
          <div className="flex items-center justify-center mb-4">
            <div className="relative w-32 h-32">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="16" fill="none" stroke="currentColor" strokeWidth="3" className="text-gray-200 dark:text-gray-700" />
                <circle
                  cx="18" cy="18" r="16" fill="none"
                  stroke="currentColor" strokeWidth="3"
                  strokeDasharray={`${2 * Math.PI * 16}`}
                  strokeDashoffset={`${2 * Math.PI * 16 * (1 - progressPercent / 100)}`}
                  strokeLinecap="round"
                  className="text-green-600"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-bold text-gray-800 dark:text-white">{progressPercent}%</span>
              </div>
            </div>
          </div>
          <div className="flex justify-around text-center">
            <div>
              <p className="text-xl font-bold text-green-600">{completedTasks}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Дууссан</p>
            </div>
            <div>
              <p className="text-xl font-bold text-yellow-600">{totalTasks - completedTasks}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Үлдсэн</p>
            </div>
            <div>
              <p className="text-xl font-bold text-gray-600 dark:text-gray-300">{totalTasks}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Нийт</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

export default Progress