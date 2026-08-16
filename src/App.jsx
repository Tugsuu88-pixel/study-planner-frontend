import Subjects from './pages/Subjects'
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Tasks from './pages/Tasks'
import Exams from './pages/Exams'
import Schedule from './pages/Schedule'
import Timer from './pages/Timer'
import GPA from './pages/GPA'
import Dashboard from './pages/Dashboard'
import Progress from './pages/Progress'
import Settings from './pages/Settings'
function App() {
  const [darkMode, setDarkMode] = useState(() => {
  return localStorage.getItem('darkMode') === 'true'
})

useEffect(() => {
  localStorage.setItem('darkMode', darkMode)
}, [darkMode])

  const navItems = [
    { path: '/', label: 'Dashboard', icon: '🏠' },
    { path: '/schedule', label: 'Schedule', icon: '📅' },
    { path: '/tasks', label: 'Tasks', icon: '✅' },
    { path: '/exams', label: 'Exams', icon: '📝' },
    { path: '/subjects', label: 'Subjects', icon: '📚' },
    { path: '/timer', label: 'Timer', icon: '⏱️' },
    { path: '/gpa', label: 'GPA', icon: '🎓' },
    { path: '/progress', label: 'Progress', icon: '📊' },
    { path: '/settings', label: 'Settings', icon: '⚙️' },
  ]

  return (
    <BrowserRouter>
      <div className={darkMode ? 'dark' : ''}>
        <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">

          {/* SIDEBAR - Desktop */}
          <aside className="hidden md:flex md:flex-col w-56 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 p-4">
            <h1 className="text-xl font-bold text-blue-600 mb-8">Study Planner</h1>
            <nav className="flex flex-col gap-1">
              {navItems.map(item => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-600 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-gray-700'
                    }`
                  }
                >
                  <span>{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </aside>

          {/* MAIN CONTENT */}
          <main className="flex-1 p-4 pb-20 md:pb-4">
            <Routes>
              <Route path="/" element={<Dashboard />} />
             <Route path="/schedule" element={<Schedule />} />
              <Route path="/tasks" element={<Tasks />} />
              <Route path="/exams" element={<Exams />} />
              <Route path="/subjects" element={<Subjects />} />
              <Route path="/timer" element={<Timer />} />
              <Route path="/gpa" element={<GPA />} />
              <Route path="/progress" element={<Progress />} />
              <Route path="/settings" element={<Settings darkMode={darkMode} setDarkMode={setDarkMode} />} />
            </Routes>
          </main>

         {/* BOTTOM NAV - Mobile (scrollable, all items) */}
<nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex overflow-x-auto py-2 z-10">
  {navItems.map(item => (
    <NavLink
      key={item.path}
      to={item.path}
      end={item.path === '/'}
      className={({ isActive }) =>
        `flex flex-col items-center text-xs px-3 flex-shrink-0 ${
          isActive ? 'text-blue-600' : 'text-gray-500'
        }`
      }
    >
      <span className="text-lg">{item.icon}</span>
      <span className="whitespace-nowrap">{item.label}</span>
    </NavLink>
  ))}
</nav>

        </div>
      </div>
    </BrowserRouter>
  )
}

export default App