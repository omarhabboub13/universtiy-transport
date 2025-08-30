import {  Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Language } from "./i18n";
import { useState } from "react";
import { useBuses } from "./hooks/usebus";
import { Activity } from "lucide-react";

const AppPage = ({ Languages }: { Languages: Language[] }) => {
  const { t, i18n } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState(i18n.language);
  const { data: buses = [], isLoading } = useBuses();

  function getActiveBusStats(buses: { state: string }[]) {
    const total = buses.length;

    if (total === 0) return { total: 0, activeCount: 0, activePercentage: 0 };

    const activeCount = buses.filter((bus) => bus.state === "active").length;
    const activePercentage = (activeCount / total) * 100;

    return { total, activeCount, activePercentage };
  }

  const {  activeCount, activePercentage } = getActiveBusStats(buses);

  const changeLanguage = (langCode: string) => {
    i18n.changeLanguage(langCode);
    setCurrentLanguage(langCode);
  };

  const features = [
    {
      title: t("linesPoints"),
      link: "/lines",
      icon: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0zm-3-6v12", // Route planning icon
    },
    {
      title: t("bus"),
      link: "/buses",
      icon: "M4 4h16a1 1 0 011 1v10a1 1 0 01-1 1h-1a3 3 0 11-6 0H9a3 3 0 11-6 0H4a1 1 0 01-1-1V5a1 1 0 011-1zm3 12a1 1 0 100-2 1 1 0 000 2zm10 0a1 1 0 100-2 1 1 0 000 2z",
    },
    {
      title: t("trip"),
      link: "/trips",
      icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z", // Map with location pin
    },
    {
      title: t("time"),
      link: "/times",
      icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z", // Clock face
    },
    {
      title: t("drivers"),
      link: "/drivers",
      icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z ", // Person/user icon
    },
    {
      title: t("students"),
      link: "/students",
      icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z ", // Person/user icon
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50" dir={i18n.dir()}>
      {/* Navigation Bar */}
      <nav className="bg-teal-600 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo on the left */}
          <div className="flex items-center">
            <img
              src="../logo-wide-ar.png"
              alt="TransitHub Logo"
              className="h-10 w-auto object-contain"
            />
          </div>

          {/* Language selector on the right */}
          <div className="relative">
            <select
              value={currentLanguage}
              onChange={(e) => changeLanguage(e.target.value)}
              className="appearance-none bg-teal-500 text-white text-sm font-medium rounded-md px-3 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-teal-300 focus:ring-opacity-50 border border-teal-400 hover:bg-teal-400 transition-colors duration-200 cursor-pointer"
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
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-white">
              <svg
                className="h-4 w-4 fill-current"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
              >
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
              </svg>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          {t("managementTools")}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Link to={feature.link} key={index} className="block">
              <div className="bg-white rounded-xl shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md border border-slate-100 hover:border-teal-100 hover:translate-y-[-2px]">
                <div className="p-6">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-teal-100 text-teal-600 mb-4">
                    <svg
                      className="h-6 w-6"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d={feature.icon}
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <div className="mt-2"></div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Stats Section */}
        <h2 className="text-xl font-semibold text-gray-800 mt-12 mb-4">
          {t("systemOverview")}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <div className="flex items-center space-x-3">
              <div className="bg-teal-100 p-3 rounded-xl">
                <Activity className="w-6 h-6 text-teal-600" />
              </div>
              <div>
                <div className="text-sm text-gray-600">
                  {t("activeBusesLabel")}
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  {activeCount}
                </div>
              </div>
            </div>
            <div className="mt-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">
                  {t("activeBusesCapacity")}
                </span>
                <span className="text-teal-600 font-medium">
                  {activePercentage.toFixed(2)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                <div
                  className="bg-teal-500 h-2 rounded-full"
                  style={{ width: `${activePercentage}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-500">{t("copyright")}</div>
            <div className="flex space-x-6">
              <a href="#" className="text-gray-400 hover:text-gray-500">
                {t("helpCenter")}
              </a>
              <a href="#" className="text-gray-400 hover:text-gray-500">
                {t("terms")}
              </a>
              <a href="#" className="text-gray-400 hover:text-gray-500">
                {t("privacy")}
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AppPage;
