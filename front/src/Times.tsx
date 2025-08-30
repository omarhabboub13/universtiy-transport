import { useState, useCallback, useMemo, memo } from "react";
import { Edit, Trash2, Plus, Clock, AlertTriangle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Language } from "./i18n";
import type { Time, CreateTimeDto } from "./types/time.type";
import {
  useTimes,
  useCreateTime,
  useUpdateTime,
  useDeleteTime,
} from "./hooks/usetime";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { DeleteConfirmationModalI18n } from "./confirm";

// Memoized Modal component for better performance
const Modal = memo(
  ({
    isOpen,
    onClose,
    title,
    children,
    className = "",
  }: {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    className?: string;
  }) => {
    if (!isOpen) return null;

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/40 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={onClose}
      >
        <div
          className={`relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6 border border-gray-200 ${className}`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <button
            type="button"
            className="absolute right-4 top-4 rounded-md text-gray-400 hover:text-gray-500 focus:outline-none"
            onClick={onClose}
          >
            <span className="sr-only">Close</span>
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>

          {/* Icon + Title */}
          <div className="flex flex-col items-center mb-4">
            {/* <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-2">
              <svg
                className="w-6 h-6 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div> */}
            <h2
              id="modal-title"
              className="text-xl font-semibold text-gray-900 text-center"
            >
              {title}
            </h2>
          </div>

          {/* Content */}
          <div className="text-sm text-gray-700 text-center">{children}</div>
        </div>
      </div>
    );
  }
);


Modal.displayName = "Modal";

// Memoized Loading component
const LoadingSpinner = memo(({ message }: { message: string }) => (
  <div className="min-h-screen flex justify-center items-center">
    <div className="flex flex-col items-center space-y-4">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
      <p className="text-gray-500">{message}</p>
    </div>
  </div>
));

LoadingSpinner.displayName = "LoadingSpinner";

// Memoized Error component
const ErrorMessage = memo(({ message }: { message: string }) => (
  <div className="min-h-screen flex justify-center items-center">
    <div className="text-center">
      <AlertTriangle className="mx-auto h-12 w-12 text-red-500 mb-4" />
      <p className="text-red-500 text-lg">{message}</p>
    </div>
  </div>
));

ErrorMessage.displayName = "ErrorMessage";

// Memoized TimeCard component for mobile view
const TimeCard = memo(
  ({
    time,
    onEdit,
    onDelete,
    t,
  }: {
    time: Time;
    onEdit: (time: Time) => void;
    onDelete: (time: Time) => void;
    t: (key: string) => string;
  }) => (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 hover:shadow-md transition duration-150">
      <h3 className="text-lg font-medium text-gray-900 mb-3 flex items-center">
        <Clock className="w-5 h-5 mr-2 text-teal-600" />
        {time.times}
      </h3>
      <div className="flex space-x-2">
        <button
          onClick={() => onEdit(time)}
          className="flex-1 inline-flex justify-center items-center px-3 py-2 bg-amber-500 hover:bg-amber-400 text-white rounded-md shadow-sm transition duration-150 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
          aria-label={`${t("Edit")} ${time.times}`}
        >
          <Edit className="w-4 h-4 mr-1" />
          {t("update")}
        </button>
        <button
          onClick={() => onDelete(time)}
          className="flex-1 inline-flex justify-center items-center px-3 py-2 bg-red-500 hover:bg-red-400 text-white rounded-md shadow-sm transition duration-150 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
          aria-label={`${t("Delete")} ${time.times}`}
        >
          <Trash2 className="w-4 h-4 mr-1" />
          {t("delete")}
        </button>
      </div>
    </div>
  )
);

TimeCard.displayName = "TimeCard";

// Memoized TimeRow component for desktop table
const TimeRow = memo(
  ({
    time,
    onEdit,
    onDelete,
    t,
  }: {
    time: Time;
    onEdit: (time: Time) => void;
    onDelete: (time: Time) => void;
    t: (key: string) => string;
  }) => (
    <tr className="hover:bg-teal-50 transition duration-150">
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-center">
        {time.times}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2 text-center">
        <button
          onClick={() => onEdit(time)}
          className="text-teal-600 hover:text-teal-800 p-1 rounded focus:outline-none focus:ring-2 focus:ring-teal-500"
          aria-label={`${t("Edit")} ${time.times}`}
        >
          <Edit size={18} />
        </button>
        <button
          onClick={() => onDelete(time)}
          className="text-red-500 hover:text-red-700 p-1 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
          aria-label={`${t("Delete")} ${time.times}`}
        >
          <Trash2 size={18} />
        </button>
      </td>
    </tr>
  )
);

TimeRow.displayName = "TimeRow";

// Memoized Empty State component
const EmptyState = memo(
  ({ onAddTime, t }: { onAddTime: () => void; t: (key: string) => string }) => (
    <div className="text-center py-12">
      <Clock className="mx-auto h-16 w-16 text-gray-400 mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">
        {t("No times found")}
      </h3>
      <p className="text-gray-500 mb-6">
        {t("Get started by adding your first time entry")}
      </p>
      <button
        onClick={onAddTime}
        className="inline-flex items-center px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition duration-150"
      >
        <Plus className="w-5 h-5 mr-2" />
        {t("addTimeButton")}
      </button>
    </div>
  )
);

EmptyState.displayName = "EmptyState";

// Time validation utility
const validateTime = (timeValue: string): boolean => {
  const trimmed = timeValue.trim();
  return trimmed.length > 0 && trimmed.length <= 100; // Add reasonable length limit
};

const TimeTablePage = ({ Languages }: { Languages: Language[] }) => {
  const { t, i18n } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState(i18n.language);
  const navigate = useNavigate();

  // Modal & form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [timeToDelete, setTimeToDelete] = useState<Time | null>(null);
  const [newTime, setNewTime] = useState("");
  const [editTime, setEditTime] = useState<Time | null>(null);

  // React Query hooks
  const { data: times = [], isLoading, isError, error } = useTimes();
  const createTimeMutation = useCreateTime();
  const updateTimeMutation = useUpdateTime();
  const deleteTimeMutation = useDeleteTime();

  // Memoized handlers
  const changeLanguage = useCallback(
    (langCode: string) => {
      i18n.changeLanguage(langCode);
      setCurrentLanguage(langCode);
    },
    [i18n]
  );

  const handleAddTime = useCallback(() => {
    if (!validateTime(newTime)) {
      toast.error(t("Please enter a valid time"));
      return;
    }

    const dto: CreateTimeDto = { time: newTime.trim() };
    createTimeMutation.mutate(dto, {
      onSuccess: () => {
        setNewTime("");
        setShowAddModal(false);
        toast.success(t("time added successfully"));
      },
      onError: (error) => {
        console.error("Failed to create time:", error);
        toast.error(t("Failed to add time"));
      },
    });
  }, [newTime, createTimeMutation, t]);

  const openDeleteModal = useCallback((time: Time) => {
    setTimeToDelete(time);
    setShowDeleteModal(true);
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (!timeToDelete) return;

    deleteTimeMutation.mutate(timeToDelete._id, {
      onSuccess: () => {
        toast.success(t("time deleted successfully"));
        setShowDeleteModal(false);
        setTimeToDelete(null);
      },
      onError: (error) => {
        console.error("Failed to delete time:", error);
        toast.error(t("Failed to delete time"));
      },
    });
  }, [timeToDelete, deleteTimeMutation, t]);

  const handleCancelDelete = useCallback(() => {
    setShowDeleteModal(false);
    setTimeToDelete(null);
  }, []);

  const openEditModal = useCallback((time: Time) => {
    setEditTime({ ...time }); // Create a copy to avoid mutating original
    setShowEditModal(true);
  }, []);

  const handleUpdateTime = useCallback(() => {
    if (!editTime || !validateTime(editTime.times)) {
      toast.error(t("Please enter a valid time"));
      return;
    }

    updateTimeMutation.mutate(
      {
        id: editTime._id,
        data: { time: editTime.times.trim() },
      },
      {
        onSuccess: () => {
          setShowEditModal(false);
          setEditTime(null);
          toast.success(t("time updated successfully"));
        },
        onError: (error) => {
          console.error("Failed to update time:", error);
          toast.error(t("Failed to update time"));
        },
      }
    );
  }, [editTime, updateTimeMutation, t]);

  const handleCancelEdit = useCallback(() => {
    setShowEditModal(false);
    setEditTime(null);
  }, []);

  const handleKeyPress = useCallback(
    (e: React.KeyboardEvent, action: () => void) => {
      if (e.key === "Enter") {
        e.preventDefault();
        action();
      }
    },
    []
  );

  // Callback handlers for child components
  const handleOpenAddModal = useCallback(() => setShowAddModal(true), []);
  const handleCloseAddModal = useCallback(() => {
    setShowAddModal(false);
    setNewTime(""); // Reset form on close
  }, []);

  // Memoized computed values
  const hasNoTimes = useMemo(() => times.length === 0, [times.length]);

  const isAddButtonDisabled = useMemo(
    () => createTimeMutation.isPending || !validateTime(newTime),
    [createTimeMutation.isPending, newTime]
  );

  const isUpdateButtonDisabled = useMemo(
    () =>
      updateTimeMutation.isPending ||
      !editTime ||
      !validateTime(editTime.times),
    [updateTimeMutation.isPending, editTime]
  );

  // Error message extraction
  const errorMessage = useMemo(() => {
    if (error instanceof Error) return error.message;
    return t("error");
  }, [error, t]);

  // Render loading state
  if (isLoading) {
    return <LoadingSpinner message={t("loading")} />;
  }

  // Render error state
  if (isError) {
    return <ErrorMessage message={errorMessage} />;
  }

  return (
    <div className="min-h-screen bg-slate-50" dir={i18n.dir()}>
      {/* Header */}
      <header className="bg-gradient-to-r from-teal-600 to-teal-700 text-white py-6 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {/* Logo */}
            <img
              src="../logo-wide-ar.png"
              alt="TransitHub Logo"
              className="h-10 w-auto object-contain cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => navigate("/")}
            />
            {/* Title */}
            <h1 className="text-3xl font-bold flex items-center space-x-2">
              <span>{t("pageTitle")}</span>
            </h1>
          </div>

          {/* Language Selector */}
          <select
            value={currentLanguage}
            onChange={(e) => changeLanguage(e.target.value)}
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

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          {/* Section Header */}
          <div className="bg-gradient-to-r from-teal-500 to-teal-700 text-white py-5 px-6 flex justify-between items-center">
            <h2 className="text-xl font-semibold">{t("sectionTitle")}</h2>
            <button
              onClick={handleOpenAddModal}
              className="bg-white text-teal-600 px-4 py-2 rounded-md shadow-sm hover:bg-teal-50 transition duration-150 flex items-center focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50"
              aria-label={t("addTimeButton")}
            >
              <Plus className="w-5 h-5 mr-1" />
              {t("addTimeButton")}
            </button>
          </div>

          {/* Empty State */}
          {hasNoTimes && <EmptyState onAddTime={handleOpenAddModal} t={t} />}

          {/* Desktop Table */}
          {!hasNoTimes && (
            <div className="hidden lg:block overflow-x-auto">
              <table className="min-w-full table-auto">
                <thead>
                  <tr className="bg-gray-50 text-gray-700 border-b border-gray-200">
                    <th className="px-6 py-3 text-xs font-medium uppercase tracking-wider text-center">
                      {t("label")}
                    </th>
                    <th className="px-6 py-3 text-xs font-medium uppercase tracking-wider text-center">
                      {t("Actions")}
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200 text-gray-700">
                  {times.map((time) => (
                    <TimeRow
                      key={time._id}
                      time={time}
                      onEdit={openEditModal}
                      onDelete={openDeleteModal}
                      t={t}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Mobile Card Grid */}
          {!hasNoTimes && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 lg:hidden">
              {times.map((time) => (
                <TimeCard
                  key={time._id}
                  time={time}
                  onEdit={openEditModal}
                  onDelete={openDeleteModal}
                  t={t}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Time Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={handleCloseAddModal}
        title={t("addTimeButton")}
      >
        <div>
          <input
            type="text"
            value={newTime}
            onChange={(e) => setNewTime(e.target.value)}
            onKeyPress={(e) => handleKeyPress(e, handleAddTime)}
            placeholder={t("enterTime")}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 mb-4"
            maxLength={100}
            autoFocus
          />
          <div className="flex justify-end space-x-2">
            <button
              onClick={handleCloseAddModal}
              className="px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-100 transition focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              {t("cancel")}
            </button>
            <button
              onClick={handleAddTime}
              disabled={isAddButtonDisabled}
              className="px-4 py-2 rounded-md bg-teal-600 text-white hover:bg-teal-700 transition disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {createTimeMutation.isPending ? t("Adding...") : t("add")}
            </button>
          </div>
        </div>
      </Modal>

      {/* Edit Time Modal */}
      <Modal
        isOpen={showEditModal && !!editTime}
        onClose={handleCancelEdit}
        title={t("update")}
      >
        {editTime && (
          <div>
            <input
              type="text"
              value={editTime.times}
              onChange={(e) =>
                setEditTime({ ...editTime, times: e.target.value })
              }
              onKeyPress={(e) => handleKeyPress(e, handleUpdateTime)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 mb-4"
              maxLength={100}
              autoFocus
            />
            <div className="flex justify-end space-x-2">
              <button
                onClick={handleCancelEdit}
                className="px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-100 transition focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                {t("cancel")}
              </button>
              <button
                onClick={handleUpdateTime}
                disabled={isUpdateButtonDisabled}
                className="px-4 py-2 rounded-md bg-teal-600 text-white hover:bg-teal-700 transition disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {updateTimeMutation.isPending ? "Updating..." : t("update")}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModalI18n
        isOpen={showDeleteModal && !!timeToDelete}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        itemName={timeToDelete?.times}
        isDeleting={deleteTimeMutation.isPending}
        t={t}
      />
    </div>
  );
};

export default TimeTablePage;
