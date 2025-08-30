import { useState } from "react";
import { Edit, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Language } from "./i18n";
import type {
  Driver,
  CreateDriverPayload,
  UpdateDriverPayload,
} from "./types/driver.types";
import { useDrivers } from "./hooks/usedrivers";
import { useBuses } from "./hooks/usebus";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

const DriverTablePage = ({ Languages }: { Languages: Language[] }) => {
  const { t, i18n } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState(i18n.language);
  const { data: buses } = useBuses();

  //   const [busId, setBusId] = useState<string>("");
  // Modal & form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [driverToDelete, setDriverToDelete] = useState<Driver | null>(null);
  const [newDriver, setNewDriver] = useState({
    name: "",
    phone: "",
    BusId: "",
  });
  const [editDriver, setEditDriver] = useState<Driver | null>(null);

  // Change language
  const changeLanguage = (langCode: string) => {
    i18n.changeLanguage(langCode);
    setCurrentLanguage(langCode);
  };
  const navigate = useNavigate();
  // React Query hooks
  const {
    drivers = [],
    isLoading,
    isError,
    createDriver,
    updateDriver,
    deleteDriver,
    isCreating,
    isUpdating,
    isDeleting,
  } = useDrivers();

  // Handlers
  const handleToggleActive = (driverId: string, currentStatus: boolean) => {
    updateDriver({ id: driverId, payload: { isActive: !currentStatus } });
  };
  const handleAddDriver = () => {
    const { name, phone, BusId } = newDriver;

    // Check that all required fields are non-empty strings
    if (name.trim() && phone.trim() && BusId.trim()) {
      const payload: CreateDriverPayload = {
        name: name.trim(),
        phone: phone.trim(),
        BusId: BusId.trim(),
        isActive: false,
      };

      createDriver(payload, {
        onSuccess: () => {
          setNewDriver({ name: "", phone: "", BusId: "" });
          setShowAddModal(false);
          toast.success(t("driver added successfully"));
        },
        onError: (error) => {
          console.error("Failed to create driver:", error);
          // optionally show error feedback to user
        },
      });
    } else {
      // Optional: show validation feedback for missing fields
      console.warn("Please fill in all fields");
    }
  };

  const openDeleteModal = (driver: Driver) => {
    setDriverToDelete(driver);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = () => {
    if (driverToDelete) {
      deleteDriver(driverToDelete._id, {
        onSuccess: () => {
          toast.success(t("driver deleted successfully"));
          setShowDeleteModal(false);
          setDriverToDelete(null);
        },
        onError: (error) => {
          console.error("Failed to delete driver:", error);
          toast.error(t("Failed to delete driver"));
        },
      });
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setDriverToDelete(null);
  };

  const openEditModal = (driver: Driver) => {
    setEditDriver(driver);
    setShowEditModal(true);
  };

  const handleUpdateDriver = () => {
    // Check that all required fields are non-empty strings
    if (
      editDriver?.name.trim() &&
      editDriver.phone.trim() &&
      editDriver.BusId.trim()
    ) {
      const payload: UpdateDriverPayload = {
        name: editDriver.name.trim(),
        phone: editDriver.phone.trim(),
        BusId: editDriver.BusId.trim(),
      };

      updateDriver(
        { id: editDriver._id, payload },
        {
          onSuccess: () => {
            setEditDriver(null);
            setShowEditModal(false);
            toast.success(t("driver updated successfully"));
          },
        }
      );
    }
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
            {/* Logo */}
            <img
              src="../logo-wide-ar.png"
              alt="TransitHub Logo"
              className="h-10 w-auto object-contain cursor-pointer"
              onClick={() => navigate("/")}
            />

            {/* Title */}
            <h1 className="text-3xl font-bold">{t("Driver Management")}</h1>
          </div>
          {/* Language Selector */}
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
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="bg-gradient-to-r from-teal-500 to-teal-700 text-white py-5 px-6 flex justify-between items-center">
            <h2 className="text-xl font-semibold">{t("Drivers List")}</h2>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-white text-teal-600 px-4 py-2 rounded-md shadow-sm hover:bg-teal-50 transition duration-150 flex items-center"
            >
              <svg
                className="w-5 h-5 mr-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                />
              </svg>
              {t("Add Driver")}
            </button>
          </div>

          {/* Table for Desktop */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="min-w-full table-auto">
              <thead>
                <tr className="bg-gray-50 text-gray-700 border-b border-gray-200">
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider">
                    {t("Name")}
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider">
                    {t("Phone")}
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider">
                    {t("Bus")}
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase">
                    {t("Active")}
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider">
                    {t("Actions")}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200 text-gray-700">
                {drivers.map((driver) => (
                  <tr
                    key={driver._id}
                    className="hover:bg-teal-50 transition duration-150"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-center">
                      {driver.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                      {driver.phone}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {buses?.find((bus) => bus._id === driver.BusId)?.number ||
                        t("unknown")}
                    </td>
                    <td className="px-6 py-4 text-sm text-center">
                      <label className="inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={driver.isActive}
                          onChange={() =>
                            handleToggleActive(driver._id, driver.isActive)
                          }
                        />
                        <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-teal-500 rounded-full peer peer-checked:bg-teal-500 relative transition duration-200">
                          <div className="absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transform transition-transform duration-200 peer-checked:translate-x-5 peer-checked:left-auto peer-checked:right-1"></div>
                        </div>
                      </label>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2 text-center">
                      <button
                        onClick={() => openEditModal(driver)}
                        className="text-teal-600 hover:text-teal-800"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => openDeleteModal(driver)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Card Grid for Mobile */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 lg:hidden">
            {drivers.map((driver) => (
              <div
                key={driver._id}
                className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 hover:shadow-md transition duration-150"
              >
                <div className="flex justify-between items-center mb-2"></div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {driver.name}
                </h3>
                <p className="text-sm text-gray-600 mb-1">
                  <span className="font-medium">Phone:</span> {driver.phone}
                </p>
                <p className="text-sm text-gray-600 mb-3">
                  <span className="font-medium">Bus:</span>{" "}
                  {buses?.find((bus) => bus._id === driver.BusId)?.number ||
                    t("unknown")}
                </p>
                <div className="flex space-x-2">
                  <button
                    onClick={() => openEditModal(driver)}
                    className="flex-1 inline-flex justify-center items-center px-3 py-2 bg-amber-500 hover:bg-amber-400 text-white rounded-md shadow-sm transition duration-150 text-sm"
                  >
                    <svg
                      className="w-4 h-4 mr-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                    {t("Update")}
                  </button>
                  <button
                    onClick={() => openDeleteModal(driver)}
                    className="flex-1 inline-flex justify-center items-center px-3 py-2 bg-red-500 hover:bg-red-400 text-white rounded-md shadow-sm transition duration-150 text-sm"
                  >
                    <svg
                      className="w-4 h-4 mr-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                    {t("Delete")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Driver Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 bg-black/50 bg-opacity-50 flex justify-center items-center z-50"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-lg shadow-lg p-6 w-11/12 max-w-md">
            <h2 className="text-xl font-semibold mb-4">{t("Add Driver")}</h2>
            <div className="space-y-4">
              <input
                type="text"
                value={newDriver.name}
                onChange={(e) =>
                  setNewDriver({ ...newDriver, name: e.target.value })
                }
                placeholder="Enter driver name"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <input
                type="text"
                value={newDriver.phone}
                onChange={(e) =>
                  setNewDriver({ ...newDriver, phone: e.target.value })
                }
                placeholder="Enter phone number"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <label htmlFor="bus" className="block font-medium mb-1">
                {t("Bus")}
              </label>
              <select
                className="w-full border border-gray-300 rounded-md p-2"
                value={newDriver.BusId}
                onChange={(e) =>
                  setNewDriver((prev) => ({ ...prev, BusId: e.target.value }))
                }
              >
                <option value="">Select bus</option>
                {buses?.map((bus) => (
                  <option key={bus._id} value={bus._id}>
                    {bus.number}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end space-x-2 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-100 transition"
              >
                {t("Cancel")}
              </button>
              <button
                onClick={handleAddDriver}
                disabled={isCreating}
                className="px-4 py-2 rounded-md bg-teal-600 text-white hover:bg-teal-700 transition disabled:opacity-50"
              >
                {isCreating ? t("Adding...") : t("Add")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Driver Modal */}
      {showEditModal && editDriver && (
        <div
          className="fixed inset-0 bg-black/50 bg-opacity-50 flex justify-center items-center z-50"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-lg shadow-lg p-6 w-11/12 max-w-md">
            <h2 className="text-xl font-semibold mb-4">Update Driver</h2>
            <div className="space-y-4">
              <input
                type="text"
                value={editDriver.name}
                onChange={(e) =>
                  setEditDriver({ ...editDriver, name: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <input
                type="text"
                value={editDriver.phone}
                onChange={(e) =>
                  setEditDriver({ ...editDriver, phone: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <label htmlFor="bus" className="block font-medium mb-1">
                {t("Bus")}
              </label>
              <select
                className="w-full border border-gray-300 rounded-md p-2"
                value={editDriver.BusId}
                onChange={(e) =>
                  setEditDriver({ ...editDriver, BusId: e.target.value })
                }
              >
                <option value="">Select bus</option>
                {buses?.map((bus) => (
                  <option key={bus._id} value={bus._id}>
                    {bus.number}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end space-x-2 mt-6">
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditDriver(null);
                }}
                className="px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-100 transition"
              >
                {t("Cancel")}
              </button>
              <button
                onClick={handleUpdateDriver}
                disabled={isUpdating}
                className="px-4 py-2 rounded-md bg-teal-600 text-white hover:bg-teal-700 transition disabled:opacity-50"
              >
                {isUpdating ? "Updating..." : t("Update")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && driverToDelete && (
        <div
          className="fixed inset-0 bg-black/50 bg-opacity-50 flex justify-center items-center z-50"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-lg shadow-lg p-6 w-11/12 max-w-md">
            <div className="flex items-center mb-4">
              <div className="flex-shrink-0 w-12 h-12 mx-auto bg-red-100 rounded-full flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                  />
                </svg>
              </div>
            </div>
            <h2 className="text-xl font-semibold text-center mb-2 text-gray-900">
              {t("Confirm Delete")}
            </h2>
            <p className="text-gray-600 text-center mb-6">
              {t("Are you sure you want to delete driver")}{" "}
              <strong>{driverToDelete.name}</strong>?{" "}
              {t("This action cannot be undone")}.
            </p>
            <div className="flex justify-center space-x-3">
              <button
                onClick={handleCancelDelete}
                className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 transition focus:outline-none focus:ring-2 focus:ring-gray-300"
              >
                {t("Cancel")}
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 transition disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                {isDeleting ? t("Deleting...") : t("Delete")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DriverTablePage;
