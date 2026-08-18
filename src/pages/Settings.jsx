function Settings({ darkMode, setDarkMode }) {
  const clearAllData = () => {
    if (confirm('Бүх GPA мэдээллийг устгах уу? (Энэ зөвхөн GPA-д хамаарна, бусад мэдээлэл backend дээр хадгалагдсан хэвээр байна)')) {
      localStorage.removeItem('gpa_entries')
      alert('Устгагдлаа')
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Тохиргоо</h1>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 mb-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md">
              {darkMode ? '🌙' : '☀️'}
            </div>
            <div>
              <h3 className="font-bold text-gray-800 dark:text-white">Харанхуй горим</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Дэлгэцийг харанхуй өнгөтэй болгох</p>
            </div>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`w-14 h-8 rounded-full flex items-center px-1 transition-all duration-300 ${
              darkMode ? 'bg-gradient-to-r from-blue-600 to-indigo-600 justify-end' : 'bg-gray-300 justify-start'
            }`}
          >
            <div className="w-6 h-6 bg-white rounded-full shadow-md"></div>
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-md">
            📖
          </div>
          <h3 className="font-bold text-gray-800 dark:text-white">Мэдээлэл</h3>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Study Planner — их сургуулийн оюутнуудад зориулсан хичээл, даалгавар, шалгалт, судалгааны цагийг удирдах систем.
        </p>
        <button
          onClick={clearAllData}
          className="text-red-500 text-sm font-medium hover:underline"
        >
          GPA мэдээлэл цэвэрлэх
        </button>
      </div>
    </div>
  )
}

export default Settings