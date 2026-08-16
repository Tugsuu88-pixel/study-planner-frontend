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

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 mb-4">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="font-bold text-gray-800 dark:text-white">Харанхуй горим</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Дэлгэцийг харанхуй өнгөтэй болгох</p>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`w-14 h-8 rounded-full flex items-center px-1 transition ${darkMode ? 'bg-blue-600 justify-end' : 'bg-gray-300 justify-start'}`}
          >
            <div className="w-6 h-6 bg-white rounded-full shadow"></div>
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
        <h3 className="font-bold text-gray-800 dark:text-white mb-2">Мэдээлэл</h3>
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