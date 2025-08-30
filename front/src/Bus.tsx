import { useState } from "react";
import {
  Edit,
  Trash2,
  Plus,
  Upload,
  X,
  Image as ImageIcon,
} from "lucide-react";
import {
  useBuses,
  useCreateBus,
  useDeleteBus,
  useUpdateBus,
} from "./hooks/usebus";
import { Bus, CreateBusDto } from "./types/bus.types";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { DeleteConfirmationModalI18n } from "./confirm"; // adjust path if needed

// Use CreateBusDto as the form data type since it matches what we need
type CreateBusFormData = Omit<CreateBusDto, "photo"> & {
  photo: File | null;
};

const initialFormState: CreateBusFormData = {
  number: "",
  plateNumber: "",
  maxCapacity: 0,
  state: "active", // ✅ now it's recognized as a valid literal
  currentLocationX: 0,
  currentLocationY: 0,
  photo: null,
};

const BASE_URL = "http://localhost:3000";
// File upload component
const FileUpload = ({
  onFileChange,
  currentFile,
  placeholder = "Upload bus photo",
}: {
  onFileChange: (file: File | undefined) => void;
  currentFile?: File;
  placeholder?: string;
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  // Handle file selection
  const handleFileSelect = (file: File | undefined) => {
    if (file) {
      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setPreview(previewUrl);
    } else {
      setPreview(null);
    }
    onFileChange(file);
  };

  // Handle drag events
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files[0] && files[0].type.startsWith("image/")) {
      handleFileSelect(files[0]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    handleFileSelect(file);
  };

  const removeFile = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setPreview(null);
    handleFileSelect(undefined);
  };

  return (
    <div className="w-full">
      {preview ? (
        // File preview
        <div className="relative">
          <div className="border-2 border-gray-200 rounded-lg p-4 bg-gray-50">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <img
                  src={preview}
                  alt="Preview"
                  className="w-16 h-16 object-cover rounded-lg border"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {currentFile?.name || "Selected image"}
                </p>
                <p className="text-sm text-gray-500">
                  {currentFile?.size
                    ? (currentFile.size / 1024).toFixed(1) + " KB"
                    : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={removeFile}
                className="flex-shrink-0 p-1 text-gray-400 hover:text-red-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        // File upload area
        <div
          className={`relative border-2 border-dashed rounded-lg p-6 transition-all duration-200 cursor-pointer group hover:border-teal-400 hover:bg-teal-50/50 ${
            isDragging
              ? "border-teal-400 bg-teal-50"
              : "border-gray-300 bg-gray-50/50"
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => document.getElementById("file-input")?.click()}
        >
          <input
            id="file-input"
            type="file"
            accept="image/*"
            onChange={handleInputChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="text-center">
            <div
              className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-4 transition-colors ${
                isDragging
                  ? "bg-teal-100"
                  : "bg-gray-100 group-hover:bg-teal-100"
              }`}
            >
              {isDragging ? (
                <Upload className="w-6 h-6 text-teal-600" />
              ) : (
                <ImageIcon className="w-6 h-6 text-gray-400 group-hover:text-teal-600" />
              )}
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700">
                {isDragging ? "Drop image here" : placeholder}
              </p>
              <p className="text-xs text-gray-500">
                {isDragging ? "" : "Drag & drop or click to browse"}
              </p>
              <p className="text-xs text-gray-400">PNG, JPG, GIF up to 10MB</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const BusPage = ({
  Languages = [
    { code: "en", name: "English" },
    { code: "ar", name: "العربية" },
  ],
}) => {
  const { data: buses = [], isLoading } = useBuses();
  const createBus = useCreateBus();
  const updateBus = useUpdateBus();
  const deleteBus = useDeleteBus();
  const navigate = useNavigate();
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const { t, i18n } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState(i18n.language);

  const changeLanguage = (langCode: string) => {
    i18n.changeLanguage(langCode);
    setCurrentLanguage(langCode);
  };

  // Modal & form states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [busToDelete, setBusToDelete] = useState<Bus | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [formData, setFormData] = useState<CreateBusDto>(initialFormState);
  const [editingBus, setEditingBus] = useState<Bus | null>(null);
  const handleAddBus = () => {
    if (
      formData.number.trim() &&
      formData.plateNumber.trim() &&
      formData.maxCapacity > 0 // ensure maxCapacity is filled and valid
    ) {
      const formDataToSend = new FormData();
      formDataToSend.append("number", formData.number);
      formDataToSend.append("maxCapacity", formData.maxCapacity.toString()); // ✅ Added maxCapacity
      formDataToSend.append("plateNumber", formData.plateNumber);
      formDataToSend.append("state", formData.state);
      formDataToSend.append(
        "currentLocationX",
        formData.currentLocationX.toString()
      );
      formDataToSend.append(
        "currentLocationY",
        formData.currentLocationY.toString()
      );

      if (formData.photo) {
        formDataToSend.append("photo", formData.photo);
      }

      createBus.mutate(formDataToSend, {
        onSuccess: () => {
          setFormData(initialFormState);
          setShowAddModal(false);
          toast.success(t("bus added successfully"));
        },
      });
    }
  };
  const openDeleteModal = (bus: Bus) => {
    setBusToDelete(bus);
    setShowDeleteModal(true);
  };

  const handleCancelDelete = () => {
    setBusToDelete(null);
    setShowDeleteModal(false);
  };

  const handleConfirmDelete = () => {
    if (!busToDelete) return;

    deleteBus.mutate(busToDelete._id, {
      onSuccess: () => {
        toast.success(t("bus deleted successfully"));
        setShowDeleteModal(false);
        setBusToDelete(null);
      },
      onError: () => {
        toast.error(t("failed to delete bus"));
      },
    });
  };

  const openEditModal = (bus: Bus) => {
    setEditingBus(bus);
    setFormData({
      number: bus.number,
      plateNumber: bus.plateNumber,
      maxCapacity: bus.maxCapacity, // ✅ Add this line
      photo: undefined, // Reset photo field for new file upload
      state: bus.state,
      currentLocationX: bus.currentLocationX,
      currentLocationY: bus.currentLocationY,
    });
    setShowEditModal(true);
  };

  const handleUpdateBus = () => {
    if (
      editingBus &&
      formData?.number?.trim() &&
      formData?.plateNumber?.trim()
    ) {
      updateBus.mutate(
        {
          id: editingBus._id,
          data: formData,
        },
        {
          onSuccess: () => {
            setShowEditModal(false);
            setEditingBus(null);
            setFormData(initialFormState);
            toast.success(t("bus updated successfully"));
          },
        }
      );
    }
  };

  const numericFields = new Set<keyof CreateBusDto>([
    "maxCapacity",
    "currentLocationX",
    "currentLocationY",
  ]);

  const handleInputChange = (
    field: keyof CreateBusDto,
    value: string | number | File | undefined
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: numericFields.has(field) ? Number(value) : value,
    }));
  };

  const handleFileChange = (file: File | undefined) => {
    setFormData((prev) => ({
      ...prev,
      photo: file,
    }));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <p className="text-gray-500">Loading...</p>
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
            <h1 className="text-3xl font-bold">{t("bus")}</h1>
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
            <h2 className="text-xl font-semibold">{t("Bus Fleet")}</h2>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-white text-teal-600 px-4 py-2 rounded-md shadow-sm hover:bg-teal-50 transition duration-150 flex items-center"
            >
              <Plus className="w-5 h-5 mr-1" />
              {t("addbus")}
            </button>
          </div>

          {/* Table for Desktop */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="min-w-full table-auto">
              <thead>
                <tr className="bg-gray-50 text-gray-700 border-b border-gray-200">
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider">
                    {t("Photo")}
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider">
                    {t("Number")}
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider">
                    {t("maxCapacity")}
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider">
                    {t("Plate Number")}
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider">
                    {t("State")}
                  </th>

                  <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider">
                    {t("Actions")}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200 text-gray-700">
                {buses.map((bus) => (
                  <tr
                    key={bus._id}
                    className="hover:bg-teal-50 transition duration-150"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      {bus.photo ? (
                        <div className="flex justify-center">
                          <img
                            src={`${BASE_URL}${bus.photo}`}
                            alt={`Bus ${bus.number}`}
                            onClick={() =>
                              setSelectedPhoto(`${BASE_URL}${bus.photo}`)
                            }
                            className="w-12 h-12 object-cover rounded-lg border border-gray-200 shadow-sm cursor-pointer hover:scale-105 transition"
                          />
                        </div>
                      ) : (
                        <div className="flex justify-center">
                          <div className="w-12 h-12 bg-gray-100 rounded-lg border border-gray-200 flex items-center justify-center">
                            <ImageIcon className="w-6 h-6 text-gray-400" />
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-center">
                      {bus.number}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-center">
                      {bus.maxCapacity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                      {bus.plateNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          bus.state === "active"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {bus.state}
                      </span>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2 text-center">
                      <button
                        onClick={() => openEditModal(bus)}
                        className="text-teal-600 hover:text-teal-800"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => openDeleteModal(bus)}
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
            {buses.map((bus) => (
              <div
                key={bus._id}
                className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 hover:shadow-md transition duration-150"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center space-x-3">
                    {/* Bus Photo */}
                    {bus.photo ? (
                      <img
                        src={`${BASE_URL}${bus.photo}`}
                        alt={`Bus ${bus.number}`}
                        onClick={() =>
                          setSelectedPhoto(`${BASE_URL}${bus.photo}`)
                        }
                        className="w-12 h-12 object-cover rounded-lg border border-gray-200 shadow-sm cursor-pointer hover:scale-105 transition"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-gray-100 rounded-lg border border-gray-200 flex items-center justify-center">
                        <ImageIcon className="w-8 h-8 text-gray-400" />
                      </div>
                    )}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">
                        Bus {bus.number}
                      </h3>
                      <p className="text-sm text-gray-500">{bus.plateNumber}</p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      bus.state === "active"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {bus.state}
                  </span>
                </div>

                <div className="flex space-x-2 mt-3">
                  <button
                    onClick={() => openEditModal(bus)}
                    className="flex-1 inline-flex justify-center items-center px-3 py-2 bg-teal-700 hover:bg-teal-600 text-white rounded-md shadow-sm transition duration-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-1"
                  >
                    <svg
                      className="w-4 h-4 mr-1.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                    Edit
                  </button>

                  <button
                    onClick={() => openDeleteModal(bus)}
                    className="flex-1 inline-flex justify-center items-center px-3 py-2 bg-red-600 hover:bg-red-500 text-white rounded-md shadow-sm transition duration-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1"
                  >
                    <svg
                      className="w-4 h-4 mr-1.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Bus Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 bg-black/50 bg-opacity-50 flex justify-center items-center z-50"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-lg shadow-lg p-6 w-11/12 max-w-2xl">
            <h2 className="text-xl font-semibold mb-4">{t("AddNewBus")}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <input
                type="text"
                value={formData.number}
                onChange={(e) => handleInputChange("number", e.target.value)}
                placeholder="Bus Number"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <input
                type="text"
                value={formData.plateNumber}
                onChange={(e) =>
                  handleInputChange("plateNumber", e.target.value)
                }
                placeholder="Plate Number"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <FileUpload
                onFileChange={handleFileChange}
                currentFile={formData.photo ?? undefined}
                placeholder="Upload bus photo"
              />

              <select
                value={formData.state}
                onChange={(e) => handleInputChange("state", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <input
                type="number"
                placeholder="Enter bus maxCapacity (e.g. 45)"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
                value={formData.maxCapacity}
                onChange={(e) =>
                  handleInputChange("maxCapacity", e.target.value)
                }
              />
            </div>
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setFormData(initialFormState);
                }}
                className="px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-100 transition"
              >
                {t("Cancel")}
              </button>
              <button
                onClick={handleAddBus}
                className="px-4 py-2 rounded-md bg-teal-600 text-white hover:bg-teal-700 transition"
              >
                {t("Add Bus")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Bus Modal */}
      {showEditModal && editingBus && (
        <div
          className="fixed inset-0 bg-black/50 bg-opacity-50 flex justify-center items-center z-50"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-lg shadow-lg p-6 w-11/12 max-w-2xl">
            <h2 className="text-xl font-semibold mb-4">Edit Bus</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <input
                type="text"
                value={formData.number}
                onChange={(e) => handleInputChange("number", e.target.value)}
                placeholder="Bus Number"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <input
                type="text"
                value={formData.plateNumber}
                onChange={(e) =>
                  handleInputChange("plateNumber", e.target.value)
                }
                placeholder="Plate Number"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <FileUpload
                onFileChange={handleFileChange}
                currentFile={formData.photo ?? undefined}
                placeholder="Update bus photo"
              />
              <select
                value={formData.state}
                onChange={(e) => handleInputChange("state", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <input
                type="number"
                placeholder="Enter bus maxCapacity (e.g. 45)"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
                value={formData.maxCapacity}
                onChange={(e) =>
                  handleInputChange("maxCapacity", e.target.value)
                }
              />
            </div>
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingBus(null);
                  setFormData(initialFormState);
                }}
                className="px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-100 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateBus}
                className="px-4 py-2 rounded-md bg-teal-600 text-white hover:bg-teal-700 transition"
              >
                Update Bus
              </button>
            </div>
          </div>
        </div>
      )}
      {selectedPhoto && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="p-4 max-w-3xl w-full relative"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedPhoto}
              alt="Bus full size"
              className="w-full h-[500px] object-contain rounded-lg shadow-lg"
            />
          </div>
        </div>
      )}
      <DeleteConfirmationModalI18n
        isOpen={showDeleteModal && !!busToDelete}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        itemName={busToDelete?.number} // or use `plateNumber`, whichever identifies best
        isDeleting={deleteBus.isPending}
        t={t}
      />
    </div>
  );
};

export default BusPage;
