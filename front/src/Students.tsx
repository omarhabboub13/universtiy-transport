import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Language } from "./i18n";
import { useStudents, useUpdateStudent } from "./hooks/usestudent";
import { Student } from "./types/student.type";

const StudentsPage = ({ Languages }: { Languages: Language[] }) => {
  const { t, i18n } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState(i18n.language);
  const [currentPage, setCurrentPage] = useState(1);
  const { data: students = [], isLoading, isError } = useStudents();
  const updateStudentMutation = useUpdateStudent();
  const navigate = useNavigate();

  const studentsPerPage = 10;
  const totalPages = Math.ceil(students.length / studentsPerPage);
  const startIndex = (currentPage - 1) * studentsPerPage;
  const endIndex = startIndex + studentsPerPage;
  const currentStudents = students.slice(startIndex, endIndex);


  const changeLanguage = (langCode: string) => {
    i18n.changeLanguage(langCode);
    setCurrentLanguage(langCode);
  };

  const handleToggle = (student: Student) => {
    updateStudentMutation.mutate({
      id: student.id,
      payload: { isActive: !student.isActive },
    });
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push("...");
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push("...");
        pages.push(totalPages);
      }
    }

    return pages;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <p className="text-gray-500">{t("loading")}</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <p className="text-red-500">{t("error")}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50" dir={i18n.dir()}>
      <header className="bg-gradient-to-r from-teal-600 to-teal-700 text-white py-6 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <img
              src="../logo-wide-ar.png"
              alt="TransitHub Logo"
              className="h-10 w-auto object-contain cursor-pointer"
              onClick={() => navigate("/")}
            />
            <h1 className="text-3xl font-bold">{t("Student Management")}</h1>
          </div>
          <select
            value={i18n.language}
            onChange={(e) => i18n.changeLanguage(e.target.value)}
            className="appearance-none bg-teal-500 text-white text-sm font-medium rounded-md px-3 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-teal-300 focus:ring-opacity-50 border border-teal-400 hover:bg-teal-400 transition-colors duration-200 cursor-pointer"
            aria-label={t("Select language")}
          >
            {Languages.map((lang) => (
              <option
                key={lang.code}
                value={lang.code}
                className="bg-white text-teal-700"
              >
                {lang.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="bg-gradient-to-r from-teal-500 to-teal-700 text-white py-5 px-6 flex justify-between items-center">
            <h2 className="text-xl font-semibold">{t("Students List")}</h2>
            <div className="text-sm">
              {students.length > 0 && (
                <span>
                  {startIndex + 1}-{Math.min(endIndex, students.length)}{" "}
                  {t("of")} {students.length} {t("students")}
                </span>
              )}
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="min-w-full table-auto">
              <thead>
                <tr className="bg-gray-50 text-gray-700 border-b border-gray-200">
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase">
                    #
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase">
                    {t("Name")}
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase">
                    {t("Phone")}
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase">
                    {t("Active")}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200 text-gray-700">
                {currentStudents.map((student, index) => (
                  <tr
                    key={student.id}
                    className="hover:bg-teal-50 transition duration-150"
                  >
                    <td className="px-6 py-4 text-sm text-center">
                      {startIndex + index + 1}
                    </td>
                    <td className="px-6 py-4 text-sm text-center">
                      {student.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-center">
                      {student.phone}
                    </td>
                    <td className="px-6 py-4 text-sm text-center">
                      <label className="inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={student.isActive}
                          onChange={() => handleToggle(student)}
                        />
                        <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-teal-500 rounded-full peer peer-checked:bg-teal-500 relative transition duration-200">
                          <div className="absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transform transition-transform duration-200 peer-checked:translate-x-5 peer-checked:left-auto peer-checked:right-1"></div>
                        </div>
                      </label>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 lg:hidden">
            {currentStudents.map((student, index) => (
              <div
                key={student.id}
                className="bg-white rounded-lg border border-gray-200 shadow-sm p-4"
              >
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {student.name}
                </h3>
                <p className="text-sm text-gray-600 mb-1">
                  <span className="font-medium">{t("Phone")}:</span>{" "}
                  {student.phone}
                </p>
                <p className="text-sm text-gray-600 mb-3">
                  <span className="font-medium">#:</span>{" "}
                  {startIndex + index + 1}
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-sm">{t("Active")}</span>
                  <label className="inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={student.isActive}
                      onChange={() => handleToggle(student)}
                    />
                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-teal-500 rounded-full peer peer-checked:bg-teal-500 relative transition duration-200">
                      <div className="absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transform transition-transform duration-200 peer-checked:translate-x-5 peer-checked:left-auto peer-checked:right-1"></div>
                    </div>
                  </label>
                </div>
              </div>
            ))}
          </div>

          {/* Empty State */}
          {students.length === 0 && !isLoading && (
            <div className="p-8 text-center text-gray-500">
              {t("No students found")}
            </div>
          )}

          {/* Pagination */}
          {students.length > studentsPerPage && (
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handlePreviousPage}
                    disabled={currentPage === 1}
                    className={`px-3 py-2 text-sm font-medium rounded-md ${
                      currentPage === 1
                        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                        : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                    } transition duration-200`}
                  >
                    {t("Previous")}
                  </button>

                  <div className="flex items-center space-x-1">
                    {getPageNumbers().map((page, index) => (
                      <button
                        key={index}
                        onClick={() =>
                          typeof page === "number" && handlePageChange(page)
                        }
                        disabled={page === "..."}
                        className={`px-3 py-2 text-sm font-medium rounded-md ${
                          page === currentPage
                            ? "bg-teal-500 text-white"
                            : page === "..."
                            ? "bg-transparent text-gray-400 cursor-default"
                            : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                        } transition duration-200`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages}
                    className={`px-3 py-2 text-sm font-medium rounded-md ${
                      currentPage === totalPages
                        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                        : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                    } transition duration-200`}
                  >
                    {t("Next")}
                  </button>
                </div>

                <div className="text-sm text-gray-600">
                  {t("Page")} {currentPage} {t("of")} {totalPages}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentsPage;
