import { useState, useEffect } from 'react'

const DAYS_MN = ['Ням', 'Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба']
const DAY_NAMES = ['Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба', 'Ням']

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
    const [c, t, e, s, ss] = await Promise.all([
      fetch('https://study-planner-backend-e63b.onrender.com/api/classes').then(r => r.json()),
      fetch('https://study-planner-backend-e63b.onrender.com/api/tasks').then(r => r.json()),
      fetch('https://study-planner-backend-e63b.onrender.com/api/exams').then(r => r.json()),
      fetch('https://study-planner-backend-e63b.onrender.com/api/subjects').then(r => r.json()),
      fetch('https://study-planner-backend-e63b.onrender.com/api/study_sessions').then(r => r.json()),
    ])
    setClasses(c)
    setTasks(t)
    setExams(e)
    setSubjects(s)
    setSessions(ss)
  }

  const today = new Date()
  const todayDayName = DAYS_MN[today.getDay()]
  const todayDateStr = today.toISOString().split('T')[0]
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

  // Weekly study minutes (last 7 days)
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

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Өнөөдөр</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6 capitalize">{todayFormatted}</p>

      {/* STATS ROW */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">Өнөөдрийн хичээл</p>
          <p className="text-2xl font-bold text-blue-600">{todayClasses.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">Хийгдээгүй даалгавар</p>
          <p className="text-2xl font-bold text-yellow-600">{remainingTasks}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">Дуусгасан даалгавар</p>
          <p className="text-2xl font-bold text-green-600">{completedTasks}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">Ирэх шалгалт</p>
          <p className="text-2xl font-bold text-purple-600">{upcomingExams.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* TODAY'S CLASSES */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
          <h2 className="font-bold text-gray-800 dark:text-white mb-3">📅 Өнөөдрийн хичээл</h2>
          {todayClasses.length === 0 && <p className="text-sm text-gray-400">Өнөөдөр хичээл алга</p>}
          <div className="space-y-2">
            {todayClasses.map(c => (
              <div key={c.id} className="flex justify-between items-center border-l-4 border-blue-500 pl-3 py-1">
                <div>
                  <p className="font-medium text-gray-800 dark:text-white text-sm">{getSubjectName(c.subject_id)}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{c.room}</p>
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400">{c.start_time} - {c.end_time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* UPCOMING TASKS */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
          <h2 className="font-bold text-gray-800 dark:text-white mb-3">✅ Ойрын даалгавар</h2>
          {upcomingTasks.length === 0 && <p className="text-sm text-gray-400">Даалгавар алга</p>}
          <div className="space-y-2">
            {upcomingTasks.map(t => (
              <div key={t.id} className="flex justify-between items-center">
                <p className="text-sm text-gray-800 dark:text-white">{t.title}</p>
                <span className="text-xs text-gray-500 dark:text-gray-400">{t.deadline}</span>
              </div>
            ))}
          </div>
        </div>

        {/* UPCOMING EXAMS */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
          <h2 className="font-bold text-gray-800 dark:text-white mb-3">📝 Ойрын шалгалт</h2>
          {upcomingExams.length === 0 && <p className="text-sm text-gray-400">Шалгалт алга</p>}
          <div className="space-y-2">
            {upcomingExams.map(e => (
              <div key={e.id} className="flex justify-between items-center">
                <p className="text-sm text-gray-800 dark:text-white">{getSubjectName(e.subject_id)}</p>
                <span className="text-xs text-gray-500 dark:text-gray-400">{e.exam_date}</span>
              </div>
            ))}
          </div>
        </div>

        {/* PROGRESS */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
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

          {/* WEEKLY CHART */}
          <div className="flex items-end justify-between h-20 gap-1 mt-4">
            {weekData.map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full bg-blue-500 rounded-t"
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