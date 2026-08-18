import { useState, useEffect } from 'react'

const API_URL = 'https://study-planner-backend-e63b.onrender.com'
const DAYS_MN = ['Ням', 'Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба']

function Dashboard() {
  const [classes, setClasses] = useState([])
  const [tasks, setTasks] = useState([])
  const [exams, setExams] = useState([])
  const [subjects, setSubjects] = useState([])
  const [sessions, setSessions] = useState([])

  useEffect(() => {
    fetchAll()
  }, [])

  const fetchAll = async () => {
    const token = localStorage.getItem('token')
    const headers = { 'Authorization': `Bearer ${token}` }

    const [c, t, e, s, ss] = await Promise.all([
      fetch(`${API_URL}/api/classes`, { headers }).then(r => r.json()),
      fetch(`${API_URL}/api/tasks`, { headers }).then(r => r.json()),
      fetch(`${API_URL}/api/exams`, { headers }).then(r => r.json()),
      fetch(`${API_URL}/api/subjects`, { headers }).then(r => r.json()),
      fetch(`${API_URL}/api/study_sessions`, { headers }).then(r => r.json()),
    ])
    setClasses(Array.isArray(c) ? c : [])
    setTasks(Array.isArray(t) ? t : [])
    setExams(Array.isArray(e) ? e : [])
    setSubjects(Array.isArray(s) ? s : [])
    setSessions(Array.isArray(ss) ? ss : [])
  }

  const today = new Date()
  const todayDayName = DAYS_MN[today.getDay()]
  const todayFormatted = today.toLocaleDateString('mn-MN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })

  const getSubjectName = (id) => {
    const s = subjects.find(s => s.id === parseInt(id))
    return s ? s.name : ''
  }

  const todayClasses = classes
    .filter(c => c.day_of_week === todayDayName)
    .sort((a, b) => (a.start_time || '').localeCompare(b.start_time || ''))

  const upcomingTasks = tasks
    .filter(t => !t.completed && t.deadline)
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 5)

  const upcomingExams = exams
    .filter(e => new Date(`${e.exam_date}T${e.exam_time || '00:00'}`) >= today)
    .sort((a, b) => new Date(`${a.exam_date}T${a.exam_time || '00:00'}`) - new Date(`${b.exam_date}T${b.exam_time || '00:00'}`))
    .slice(0, 3)

  const completedTasks = tasks.filter(t => t.completed).length
  const remainingTasks = tasks.filter(t => !t.completed).length
  const progressPercent = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0

  const isUrgent = (dateStr, timeStr) => {
    const dt = new Date(`${dateStr}T${timeStr || '23:59'}`)
    const diffDays = (dt - today) / (1000 * 60 * 60 * 24)
    return diffDays <= 1
  }

  const weekData = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const dateStr = d.toISOString().split('T')[0]
    const minutes = sessions
      .filter(s => s.date === dateStr)
      .reduce((sum, s) => sum + (s.duration_minutes || 0), 0)
    return { day: DAYS_MN[d.getDay()].slice(0, 2), minutes }
  })
  const maxMinutes = Math.max(...weekData.map(d => d.minutes), 1)

  const statCards = [
    { label: 'Өнөөдрийн хичээл', value: todayClasses.length, icon: '📅', gradient: 'from-blue-500 to-blue-600' },
    { label: 'Хийгдээгүй даалгавар', value: remainingTasks, icon: '⏳', gradient: 'from-yellow-500 to-orange-500' },
    { label: 'Дуусгасан даалгавар', value: completedTasks, icon: '✅', gradient: 'from-green-500 to-emerald-600' },
    { label: 'Ирэх шалгалт', value: upcomingExams.length, icon: '📝', gradient: 'from-purple-500 to-violet-600' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Өнөөдөр</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6 capitalize">{todayFormatted}</p>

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
          <h2 className="font-bold text-gray-800 dark:text-white mb-3">📅 Өнөөдрийн хичээл</h2>
          {todayClasses.length === 0 && <p className="text-sm text-gray-400">Өнөөдөр хичээл алга</p>}
          <div className="space-y-2">
            {todayClasses.map(c => (
              <div key={c.id} className="flex justify-between items-center border-l-4 border-blue-500 pl-3 py-1.5 bg-blue-50/50 dark:bg-blue-900/10 rounded-r-lg">
                <div>
                  <p className="font-medium text-gray-800 dark:text-white text-sm">{getSubjectName(c.subject_id)}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{c.room}</p>
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400">{c.start_time} - {c.end_time}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
          <h2 className="font-bold text-gray-800 dark:text-white mb-3">✅ Ойрын даалгавар</h2>
          {upcomingTasks.length === 0 && <p className="text-sm text-gray-400">Даалгавар алга</p>}
          <div className="space-y-2">
            {upcomingTasks.map(t => {
              const urgent = isUrgent(t.deadline, '23:59')
              return (
                <div key={t.id} className="flex justify-between items-center">
                  <p className="text-sm text-gray-800 dark:text-white">{t.title}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${urgent ? 'bg-red-100 text-red-700 font-bold' : 'text-gray-500 dark:text-gray-400'}`}>
                    {t.deadline}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
          <h2 className="font-bold text-gray-800 dark:text-white mb-3">📝 Ойрын шалгалт</h2>
          {upcomingExams.length === 0 && <p className="text-sm text-gray-400">Шалгалт алга</p>}
          <div className="space-y-2">
            {upcomingExams.map(e => {
              const urgent = isUrgent(e.exam_date, e.exam_time)
              return (
                <div key={e.id} className="flex justify-between items-center">
                  <p className="text-sm text-gray-800 dark:text-white">{getSubjectName(e.subject_id)}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${urgent ? 'bg-red-100 text-red-700 font-bold' : 'text-gray-500 dark:text-gray-400'}`}>
                    {e.exam_date}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
          <h2 className="font-bold text-gray-800 dark:text-white mb-3">📊 Судалгааны явц</h2>
          <div className="flex items-center gap-4 mb-3">
            <div className="relative w-20 h-20">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="16" fill="none" stroke="currentColor" strokeWidth="3" className="text-gray-200 dark:text-gray-700" />
                <circle
                  cx="18" cy="18" r="16" fill="none"
                  stroke="currentColor" strokeWidth="3"
                  strokeDasharray={`${2 * Math.PI * 16}`}
                  strokeDashoffset={`${2 * Math.PI * 16 * (1 - progressPercent / 100)}`}
                  strokeLinecap="round"
                  className="text-blue-600"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-bold text-gray-800 dark:text-white">{progressPercent}%</span>
              </div>
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-300">
              <p>{completedTasks} дууссан</p>
              <p>{remainingTasks} үлдсэн</p>
            </div>
          </div>

          <div className="flex items-end justify-between h-20 gap-1 mt-4">
            {weekData.map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full bg-gradient-to-t from-blue-600 to-indigo-500 rounded-t transition-all"
                  style={{ height: `${(d.minutes / maxMinutes) * 60}px`, minHeight: d.minutes > 0 ? '4px' : '0px' }}
                ></div>
                <span className="text-[10px] text-gray-400">{d.day}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}

export default Dashboard