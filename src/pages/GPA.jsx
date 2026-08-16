import { useState, useEffect } from 'react'

const GRADE_POINTS = {
  'A': 4.0, 'A-': 3.7,
  'B+': 3.3, 'B': 3.0, 'B-': 2.7,
  'C+': 2.3, 'C': 2.0, 'C-': 1.7,
  'D+': 1.3, 'D': 1.0,
  'F': 0.0
}

function GPA() {
  const [entries, setEntries] = useState(() => {
    const saved = localStorage.getItem('gpa_entries')
    return saved ? JSON.parse(saved) : []
  })
  const [form, setForm] = useState({ name: '', credits: '', grade: 'A' })

  useEffect(() => {
    localStorage.setItem('gpa_entries', JSON.stringify(entries))
  }, [entries])

  const handleSubmit = (e) => {
    e.preventDefault()
    setEntries([...entries, { ...form, id: Date.now(), credits: parseFloat(form.credits) }])
    setForm({ name: '', credits: '', grade: 'A' })
  }

  const handleDelete = (id) => {
    setEntries(entries.filter(e => e.id !== id))
  }

  const totalCredits = entries.reduce((sum, e) => sum + e.credits, 0)
  const totalPoints = entries.reduce((sum, e) => sum + e.credits * GRADE_POINTS[e.grade], 0)
  const gpa = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '0.00'

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">GPA тооцоолуур</h1>

      {/* GPA DISPLAY */}
      <div className="bg-blue-600 text-white rounded-xl p-6 text-center mb-6">
        <p className="text-sm opacity-80">Таны нийт GPA</p>
        <p className="text-5xl font-bold mt-2">{gpa}</p>
        <p className="text-sm opacity-80 mt-2">{totalCredits} нийт кредит</p>
      </div>

      {/* FORM */}
      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow mb-6 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[150px]">
          <label className="text-xs text-gray-500 dark:text-gray-400">Хичээлийн нэр</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2"
          />
        </div>
        <div className="w-24">
          <label className="text-xs text-gray-500 dark:text-gray-400">Кредит</label>
          <input
            required
            type="number"
            step="0.5"
            value={form.credits}
            onChange={(e) => setForm({ ...form, credits: e.target.value })}
            className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2"
          />
        </div>
        <div className="w-24">
          <label className="text-xs text-gray-500 dark:text-gray-400">Дүн</label>
          <select
            value={form.grade}
            onChange={(e) => setForm({ ...form, grade: e.target.value })}
            className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg px-3 py-2"
          >
            {Object.keys(GRADE_POINTS).map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
        <button type="submit" className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium">
          Нэмэх
        </button>
      </form>

      {/* LIST */}
      <div className="space-y-2">
        {entries.map(entry => (
          <div key={entry.id} className="bg-white dark:bg-gray-800 rounded-xl shadow p-3 flex justify-between items-center">
            <div>
              <p className="font-bold text-gray-800 dark:text-white">{entry.name}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{entry.credits} кредит</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="bg-blue-100 text-blue-700 text-sm font-bold px-3 py-1 rounded-full">
                {entry.grade} ({GRADE_POINTS[entry.grade].toFixed(1)})
              </span>
              <button onClick={() => handleDelete(entry.id)} className="text-red-500 text-sm hover:underline">
                Устгах
              </button>
            </div>
          </div>
        ))}
        {entries.length === 0 && (
          <p className="text-center text-gray-400 py-6">Хичээл нэмээгүй байна</p>
        )}
      </div>
    </div>
  )
}

export default GPA