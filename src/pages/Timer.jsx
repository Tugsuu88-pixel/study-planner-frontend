import { useState, useEffect, useRef } from 'react'

const API_URL = 'https://study-planner-backend-e63b.onrender.com'

const MODES = {
  study: { label: 'Судалгаа', minutes: 25, gradient: 'from-blue-600 to-indigo-600', ring: 'text-blue-600' },
  short: { label: 'Богино завсарлага', minutes: 5, gradient: 'from-green-500 to-emerald-600', ring: 'text-green-600' },
  long: { label: 'Урт завсарлага', minutes: 15, gradient: 'from-purple-500 to-violet-600', ring: 'text-purple-600' },
}

function Timer() {
  const [mode, setMode] = useState(() => localStorage.getItem('timer_mode') || 'study')
  const [secondsLeft, setSecondsLeft] = useState(() => {
    const saved = localStorage.getItem('timer_secondsLeft')
    const savedMode = localStorage.getItem('timer_mode') || 'study'
    return saved !== null ? parseInt(saved) : MODES[savedMode].minutes * 60
  })
  const [isRunning, setIsRunning] = useState(() => localStorage.getItem('timer_isRunning') === 'true')
  const [completedSessions, setCompletedSessions] = useState(0)
  const intervalRef = useRef(null)

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  })
  const authOnly = () => ({ 'Authorization': `Bearer ${localStorage.getItem('token')}` })

  useEffect(() => {
    fetchTodaySessions()

    const isRunningSaved = localStorage.getItem('timer_isRunning') === 'true'
    const lastTick = localStorage.getItem('timer_lastTick')
    if (isRunningSaved && lastTick) {
      const elapsedSeconds = Math.floor((Date.now() - parseInt(lastTick)) / 1000)
      setSecondsLeft(prev => Math.max(0, prev - elapsedSeconds))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('timer_mode', mode)
    localStorage.setItem('timer_secondsLeft', secondsLeft)
    localStorage.setItem('timer_isRunning', isRunning)
    localStorage.setItem('timer_lastTick', Date.now())
  }, [mode, secondsLeft, isRunning])

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current)
            setIsRunning(false)
            handleSessionComplete()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [isRunning])

  const fetchTodaySessions = async () => {
    const res = await fetch(`${API_URL}/api/study_sessions`, { headers: authOnly() })
    const data = await res.json()
    const list = Array.isArray(data) ? data : []
    const todayStr = new Date().toISOString().split('T')[0]
    const todayCount = list.filter(s => s.date === todayStr).length
    setCompletedSessions(todayCount)
  }

  const handleSessionComplete = async () => {
    if (mode === 'study') {
      setCompletedSessions(prev => prev + 1)
      await fetch(`${API_URL}/api/study_sessions`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          date: new Date().toISOString().split('T')[0],
          duration_minutes: MODES.study.minutes,
          subject_id: null
        })
      })
    }
  }

  const switchMode = (newMode) => {
    setIsRunning(false)
    setMode(newMode)
    setSecondsLeft(MODES[newMode].minutes * 60)
  }

  const toggleTimer = () => setIsRunning(!isRunning)

  const resetTimer = () => {
    setIsRunning(false)
    setSecondsLeft(MODES[mode].minutes * 60)
  }

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  const totalSeconds = MODES[mode].minutes * 60
  const progress = ((totalSeconds - secondsLeft) / totalSeconds) * 100

  return (
    <div className="flex flex-col items-center">
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Судалгааны таймер</h1>

      <div className="flex gap-2 mb-8 flex-wrap justify-center">
        {Object.entries(MODES).map(([key, m]) => (
          <button
            key={key}
            onClick={() => switchMode(key)}
            className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
              mode === key
                ? `bg-gradient-to-r ${m.gradient} text-white shadow-md`
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="relative w-64 h-64 mb-8">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="6" className="text-gray-200 dark:text-gray-700" />
          <circle
            cx="50" cy="50" r="45" fill="none"
            stroke="currentColor" strokeWidth="6"
            strokeDasharray={`${2 * Math.PI * 45}`}
            strokeDashoffset={`${2 * Math.PI * 45 * (1 - progress / 100)}`}
            strokeLinecap="round"
            className={`${MODES[mode].ring} transition-all duration-1000`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-5xl font-bold text-gray-800 dark:text-white tabular-nums">{formatTime(secondsLeft)}</span>
          {isRunning && <span className="text-xs text-gray-400 mt-2 animate-pulse">Ажиллаж байна...</span>}
        </div>
      </div>

      <div className="flex gap-3 mb-8">
        <button
          onClick={toggleTimer}
          className={`px-8 py-3 rounded-xl font-bold text-white shadow-md transition-all ${
            isRunning
              ? 'bg-gradient-to-r from-red-500 to-rose-600 shadow-red-500/30'
              : `bg-gradient-to-r ${MODES[mode].gradient} shadow-blue-500/30`
          }`}
        >
          {isRunning ? '⏸ Зогсоох' : '▶ Эхлэх'}
        </button>
        <button
          onClick={resetTimer}
          className="px-8 py-3 rounded-xl font-bold bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition-all"
        >
          ↺ Дахин эхлэх
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400">Өнөөдөр дуусгасан session</p>
        <p className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mt-1">{completedSessions}</p>
      </div>
    </div>
  )
}

export default Timer