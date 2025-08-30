import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bus,
  Calendar,
  Clock,
  Edit,
  Trash2,
  Plus,
  ThumbsUp,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePoints } from "./hooks/usepoints";
import { Language } from "./i18n";
import { useTimes } from "./hooks/usetime";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  usePointTimesWithDetails,
  useCreatePointTime,
  useUpdatePointTime,
  useDeletePointTime,
} from "./hooks/usepoint-time";
import { useAssignBuses } from "./hooks/usealgorith";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  title?: string;
  message?: string;
  isProcessing?: boolean;
  children?: React.ReactNode;
}

interface TripDetail {
  id: string;
  point: { id: string; location: string };
  time: { id: string; time: string };
  bus?: { id: string; name: string; maxCapacity: number; state: string };
  isRunning: boolean; // ✅ add this line
}

const Modal = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Action",
  message,
  isProcessing = false,
  children,
}: ModalProps) => {
  const { t } = useTranslation();
  const modalRef = useRef(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isProcessing) onClose();
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose, isProcessing]);

  if (!isOpen) return null;
  return (
    <div
      className="fixed inset-0 bg-black/50 flex justify-center items-center z-50"
      role="dialog"
      aria-modal="true"
      aria-busy={isProcessing}
      ref={modalRef}
    >
      <div className="bg-white rounded-lg shadow-lg p-6 w-11/12 max-w-md">
        <h2 className="text-xl font-semibold text-center mb-2 text-gray-900">
          {title}
        </h2>
        <div className="text-gray-600 text-center mb-6">
          {message ? <p>{message}</p> : children}
        </div>
        {onConfirm && (
          <div className="flex justify-center space-x-3">
            <button
              onClick={onClose}
              disabled={isProcessing}
              className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
            >
              {t("cancel")}
            </button>
            <button
              onClick={onConfirm}
              disabled={isProcessing}
              className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {isProcessing ? t("saving") : t("confirm")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default function TripsPage({ Languages }: { Languages: Language[] }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const {
    data: pointtimesData,
    isLoading,
    error,
    refetch: refetchPointTimes,
  } = usePointTimesWithDetails();
  const { points } = usePoints();
  const { data: times = [] } = useTimes();
  const { mutate: assignBuses, isPending: isAssigning } = useAssignBuses();
  const createPointTime = useCreatePointTime();
  const updatePointTime = useUpdatePointTime();
  const deletePointTime = useDeletePointTime();

  const [result, setResult] = useState<TripDetail[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [pointId, setPointId] = useState<string>("");
  const [timeId, setTimeId] = useState<string>("");
  const [selectedTrip, setSelectedTrip] = useState<TripDetail | null>(null);
  const [tripToDelete, setTripToDelete] = useState<TripDetail | null>(null);
  const [isSavingAssignments, setIsSavingAssignments] = useState(false);

  const pointTimes = pointtimesData?.point_times ?? [];
  const buses = pointtimesData?.buses ?? [];
  const votes = pointtimesData?.votes ?? [];

  // Debug pointTimes structure
  useEffect(() => {
    if (pointTimes.length === 0) {
    }
  }, [pointTimes, result]);

  // Map point_times to TripDetail
  useEffect(() => {
    setResult(
      pointTimes.map((item) => {
        return {
          id: item._id,
          bus: item.busId
            ? {
                id: item.busId._id,
                name: item.busId.number,
                maxCapacity: item.busId.maxCapacity,
                state: item.busId.state,
              }
            : undefined,
          isRunning: item.isRunning,
          point: item.pointId
            ? {
                id: item.pointId._id,
                location: item.pointId.location || "Unknown",
              }
            : { id: "", location: "Unknown" },
          time: item.timeId
            ? {
                id: item.timeId._id,
                time:
                  item.timeId.scheduleTime ||
                  item.timeId.time ||
                  item.timeId.times ||
                  "N/A",
              }
            : { id: "", time: "N/A" },
        };
      })
    );
  }, [pointTimes]);

  // Reset trips
  // const handleResetTrips = async () => {
  //   setShowResetModal(false);

  //   try {
  //     const yesterdaysTrips = await pointTimeService.fetchPreviousDayTrips();

  //     // Log timeId for debugging
  //     yesterdaysTrips.forEach((trip, index) => {});

  //     if (!yesterdaysTrips.length) {
  //       toast.error(t("no_yesterday_trips"));
  //       return;
  //     }

  //     // Build CreatePointTimeDto[] with validation
  //     const newTrips = yesterdaysTrips
  //       .filter(
  //         (trip) =>
  //           (typeof trip.pointId === "object"
  //             ? trip.pointId._id
  //             : trip.pointId) &&
  //           (typeof trip.timeId === "object" ? trip.timeId._id : trip.timeId)
  //       )
  //       .map((trip) => ({
  //         pointId:
  //           typeof trip.pointId === "object" ? trip.pointId._id : trip.pointId,
  //         timeId:
  //           typeof trip.timeId === "object" ? trip.timeId._id : trip.timeId,
  //         busId:
  //           typeof trip.busId === "object"
  //             ? trip.busId?._id
  //             : trip.busId || undefined,
  //         date: new Date(), // Set to today
  //       }));

  //     if (!newTrips.length) {
  //       toast.error(t("no_valid_yesterday_trips"));
  //       return;
  //     }

  //     // Clear existing trips to avoid duplicates
  //     // await clearTodaysTrips();

  //     // Call mutation
  //     createManyTrips(newTrips, {
  //       onSuccess: (data) => {
  //         const failedTrips = data.filter((res) => !res.success);
  //         if (failedTrips.length) {
  //           const errorDetails = failedTrips.map((res, index) => ({
  //             trip: newTrips[index],
  //             error: res.error || t("failed_to_create_trip"),
  //           }));
  //           console.error("Failed Trips:", errorDetails);
  //           toast.error(
  //             t("some_trips_failed", {
  //               errors: errorDetails
  //                 .map((e) => `Point ${e.trip.pointId}: ${e.error}`)
  //                 .join(", "),
  //             })
  //           );
  //         } else {
  //           toast.success(t("trips_reset_to_yesterday"));
  //         }
  //         refetchPointTimes(); // Fetch new trips
  //       },
  //       onError: (error: any) => {
  //         const errorMessage =
  //           error.response?.data?.message ||
  //           error.message ||
  //           t("failed_to_reset_trips");
  //         console.error("Create Many Error:", error);
  //         toast.error(errorMessage);
  //       },
  //     });
  //   } catch (error: any) {
  //     const errorMessage =
  //       error.response?.data?.message ||
  //       error.message ||
  //       t("failed_to_reset_trips");
  //     console.error("Reset Trips Error:", error);
  //     toast.error(errorMessage);
  //   }
  // };

  // Count votes per point_timeId
  const voteCounts = useMemo(() => {
    return votes.reduce((acc, vote) => {
      acc[vote.point_timeId] = (acc[vote.point_timeId] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }, [votes]);

  // Delete trip
  const handleDeleteClick = (trip: TripDetail) => {
    setTripToDelete(trip);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (!tripToDelete) return;
    deletePointTime.mutate(tripToDelete.id, {
      onSuccess: () => {
        toast.success(t("trip_deleted_successfully"));
        refetchPointTimes();
      },
    });
    setShowDeleteModal(false);
    setTripToDelete(null);
  };

  // Add trip
  const handleAddTrip = () => {
    if (!pointId || !timeId) {
      toast.error(t("select_point_and_time"));
      return;
    }
    createPointTime.mutate(
      { pointId, timeId },
      {
        onSuccess: () => {
          setShowAddModal(false);
          setPointId("");
          setTimeId("");
          toast.success(t("trip_added_successfully"));
          refetchPointTimes();
        },
        onError: (error: any) => {
          if (
            error?.response?.status === 409 ||
            error?.message?.includes("duplicate")
          ) {
            toast.error(t("trip_exist"));
          } else {
            toast.error(t("failed_to_add_trip"));
          }
        },
      }
    );
  };

  // Update trip
  const handleUpdateTrip = () => {
    if (!selectedTrip?.id) return;
    updatePointTime.mutate(
      {
        id: selectedTrip.id,
        data: { pointId, timeId },
      },
      {
        onSuccess: () => {
          setShowEditModal(false);
          setSelectedTrip(null);
          setPointId("");
          setTimeId("");
          toast.success(t("trip_updated_successfully"));
          refetchPointTimes();
        },
      }
    );
  };

  // Assign and save buses
  const handleAssignBusClick = () => {
    const cleanedPointTimes = pointTimes
      .filter((pt) => pt._id && pt.pointId && pt.timeId)
      .map((pt) => ({
        _id: pt._id,
        pointId: typeof pt.pointId === "object" ? pt.pointId._id : pt.pointId,
        timeId: typeof pt.timeId === "object" ? pt.timeId._id : pt.timeId,
        point: {
          name:
            typeof pt.pointId === "object"
              ? pt.pointId.location || "Unknown"
              : "Unknown",
          locationX: 0,
          locationY: 0,
        },
      }));

    const validPointTimeIds = new Set(cleanedPointTimes.map((pt) => pt._id));
    const filteredVotes = votes
      .filter((v) => validPointTimeIds.has(v.point_timeId))
      .map((v) => ({
        point_timeId: v.point_timeId,
        studentId: v.studentId,
      }));

    const busesForPayload = buses
      .filter((bus) => bus.state === "active")
      .map((bus) => ({
        _id: bus._id,
        number: bus.number,
        maxCapacity: bus.maxCapacity,
        state: bus.state,
      }));

    if (!pointTimes?.length) {
      toast.error(t("no_trips_available"));
      return;
    }
    if (cleanedPointTimes.length === 0) {
      toast.error(t("no_valid_point_times"));
      return;
    }
    if (busesForPayload.length === 0) {
      toast.error(t("no_valid_buses_available"));
      return;
    }
    if (filteredVotes.length === 0) {
      toast(t("no_votes_for_assignment"), {
        icon: "⚠️",
        style: {
          border: "1px solid #ffcc00",
          background: "#fff3cd",
          color: "#856404",
        },
      });
    }

    setIsSavingAssignments(true);
    assignBuses(
      {
        votes: filteredVotes,
        buses: busesForPayload,
        point_times: cleanedPointTimes,
      },
      {
        onSuccess: async (data) => {
          if (!data.busAssignments) {
            toast.error(t("no_assignments_to_save"));
            setIsSavingAssignments(false);
            return;
          }

          const assignments = Object.entries(data.busAssignments) as [
            string,
            string
          ][];
          let successCount = 0;
          let errorMessages: string[] = [];

          try {
            for (const [pointTimeId, busId] of assignments) {
              const pointTime = result?.find((trip) => trip.id === pointTimeId);
              if (!pointTime) {
                errorMessages.push(`pointTimeId ${pointTimeId}: Not found`);
                continue;
              }

              await new Promise((resolve) => {
                updatePointTime.mutate(
                  {
                    id: pointTimeId,
                    data: {
                      busId,
                    },
                  },
                  {
                    onSuccess: () => {
                      successCount++;
                      resolve(true);
                    },
                    onError: (error: any) => {
                      errorMessages.push(
                        `pointTimeId ${pointTimeId}: ${
                          error.message || "Unknown error"
                        }`
                      );
                      resolve(false);
                    },
                  }
                );
              });
            }

            if (successCount === assignments.length) {
              toast.success(t("buses_assigned_and_saved"));
            } else {
              toast.error(
                t("partial_save_failure", {
                  successCount,
                  total: assignments.length,
                })
              );
              console.error("Partial save errors:", errorMessages);
            }
          } catch (error) {
            toast.error(t("failed_to_save_assignments"));
            console.error("Save Assignments Error:", error);
          } finally {
            setIsSavingAssignments(false);
            refetchPointTimes();
          }
        },

        onError: (error: any) => {
          const errorMessage =
            error.response?.data?.message ||
            error.message ||
            t("failed_to_assign_buses");
          console.error("AssignBuses Error:", {
            message: error.message,
            response: error.response?.data,
            status: error.response?.status,
            stack: error.stack,
          });
          toast.error(errorMessage);
          setIsSavingAssignments(false);
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-gray-50" dir={i18n.dir()}>
      <header className="bg-gradient-to-r from-teal-600 to-teal-700 text-white py-6 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <img
              src="../logo-wide-ar.png"
              alt="TransitHub Logo"
              className="h-10 w-auto object-contain cursor-pointer"
              onClick={() => navigate("/")}
            />
            <h1 className="text-3xl font-bold">{t("trip")}</h1>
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

      <main className="container mx-auto px-4 py-8">
        <div className="bg-gradient-to-r from-teal-500 to-teal-700 text-white py-5 px-6 flex justify-between items-center rounded-t-lg">
          <h2 className="text-xl font-semibold">{t("triptitle")}</h2>
          <div className="flex space-x-3">
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 rounded-md bg-white text-teal-600 hover:bg-teal-50 flex items-center"
            >
              <Plus size={18} className="mr-2" />
              {t("add_trip")}
            </button>
            <button
              onClick={handleAssignBusClick}
              disabled={isLoading || isAssigning || isSavingAssignments}
              className={`px-4 py-2 rounded-md flex items-center ${
                isLoading || isAssigning || isSavingAssignments
                  ? "bg-gray-300 text-gray-500"
                  : "bg-white text-teal-600 hover:bg-teal-50"
              }`}
            >
              <Bus size={18} className="mr-2" />
              {isAssigning || isSavingAssignments
                ? t("assigning")
                : t("assign_bus")}
            </button>
            {/* <button
              onClick={() => setShowResetModal(true)}
              disabled={isDeletingVotes || isCreatingMany}
              className={`px-4 py-2 rounded-md bg-white text-red-600 hover:bg-red-50 flex items-center ${
                isDeletingVotes || isCreatingMany
                  ? "bg-gray-300 text-gray-500"
                  : ""
              }`}
            >
              <Trash2 size={18} className="mr-2" />
              {isDeletingVotes || isCreatingMany
                ? t("resetting")
                : t("reset_trips")}
            </button> */}
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block bg-white rounded-lg shadow-md">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-center py-3 text-gray-600 text-sm font-medium">
                  {t("point")}
                </th>
                <th className="text-center py-3 text-gray-600 text-sm font-medium">
                  {t("time")}
                </th>
                <th className="text-center py-3 text-gray-600 text-sm font-medium">
                  {t("bus")}
                </th>
                <th className="text-center py-3 text-gray-600 text-sm font-medium">
                  {t("votes")}
                </th>
                <th className="text-center py-3 text-gray-600 text-sm font-medium">
                  {t("Actions")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="text-center py-4">
                    {t("loading")}
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={5} className="text-center py-4 text-red-500">
                    {t("error_loading_trips", { message: error.message })}
                  </td>
                </tr>
              ) : result.length > 0 ? (
                result.map((trip) => (
                  <tr key={trip.id} className="hover:bg-gray-100">
                    <td className="py-4 text-sm text-center" dir="rtl">
                      {trip.point.location}
                    </td>
                    <td className="py-4 text-sm text-center">
                      {trip.time.time}
                    </td>
                    <td className="py-4 text-sm text-center">
                      {trip.bus?.name || "-"}
                    </td>
                    <td className="py-4 text-sm text-center">
                      {voteCounts[trip.id] || 0}
                    </td>
                    <td className="py-4 text-center">
                      <button
                        onClick={() => {
                          setSelectedTrip(trip);
                          setPointId(trip.point.id);
                          setTimeId(trip.time.id);
                          setShowEditModal(true);
                        }}
                        className="text-teal-600 hover:text-teal-800 mr-2"
                        aria-label={t("edit_trip")}
                      >
                        <Edit size={20} />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(trip)}
                        className="text-red-600 hover:text-red-800"
                        aria-label={t("delete_trip")}
                      >
                        <Trash2 size={20} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-4 text-gray-500 text-sm italic"
                  >
                    {t("no_rows_found")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Layout */}
        <div className="md:hidden mt-4 space-y-4">
          {isLoading ? (
            <p className="text-center py-4">{t("loading")}</p>
          ) : error ? (
            <p className="text-center py-4 text-red-500">
              {t("error_loading_trips", { message: error.message })}
            </p>
          ) : result.length > 0 ? (
            result.map((trip) => (
              <div
                key={trip.id}
                className="bg-white rounded-lg shadow-sm p-4 flex flex-col space-y-3"
                dir="ltr"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Calendar size={20} className="text-gray-600" />
                    <span className="text-sm">{trip.point.location}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock size={20} className="text-gray-600" />
                    <span className="text-sm">{trip.time.time || "N/A"}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Bus size={20} className="text-gray-600" />
                    <span className="text-sm">{trip.bus?.name || "-"}</span>
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <ThumbsUp size={20} className="text-gray-400" />
                      <span className="text-sm">
                        {voteCounts[trip.id] || 0}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => {
                      setSelectedTrip(trip);
                      setPointId(trip.point.id);
                      setTimeId(trip.time.id);
                      setShowEditModal(true);
                    }}
                    className="text-teal-600 hover:text-teal-800"
                    aria-label={t("edit_trip")}
                  >
                    <Edit size={20} />
                  </button>
                  <button
                    onClick={() => handleDeleteClick(trip)}
                    className="text-red-600 hover:text-red-800"
                    aria-label={t("delete_trip")}
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-gray-500 text-sm italic">
              {t("no_rows_found")}
            </p>
          )}
        </div>

        {/* Add Modal */}
        <Modal
          isOpen={showAddModal}
          onClose={() => {
            setShowAddModal(false);
            setPointId("");
            setTimeId("");
          }}
          title=""
        >
          {/* Container with relative to allow positioning inside white box */}
          <div className="relative">
            {/* Close Button - Inside white modal box, top-right */}
            <button
              onClick={() => {
                setShowAddModal(false);
                setPointId("");
                setTimeId("");
              }}
              className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 text-2xl leading-none z-10"
              aria-label="Close"
            >
              &times;
            </button>

            {/* Title */}
            <h2 className="text-lg font-semibold text-center text-gray-800 mb-4">
              {t("addtrip")}
            </h2>

            {/* Modal Body */}
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="point"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  {t("point")}
                </label>
                <select
                  id="point"
                  value={pointId}
                  onChange={(e) => setPointId(e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-2 text-sm"
                >
                  <option value="" disabled>
                    {t("select_point")}
                  </option>
                  {points?.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.location}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="time"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  {t("time")}
                </label>
                <select
                  id="time"
                  value={timeId}
                  onChange={(e) => setTimeId(e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-2 text-sm"
                >
                  <option value="" disabled>
                    {t("select_time")}
                  </option>
                  {times.map((time) => (
                    <option key={time._id} value={time._id}>
                      {time.scheduleTime || time.time || time.times || "N/A"}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleAddTrip}
                className="w-full bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-700"
                disabled={createPointTime.isPending}
              >
                {createPointTime.isPending ? t("adding") : t("addtrip")}
              </button>
            </div>
          </div>
        </Modal>

        {/* Edit Modal */}
        <Modal
          isOpen={showEditModal}
          onClose={() => {
            setShowEditModal(false);
            setSelectedTrip(null);
            setPointId("");
            setTimeId("");
          }}
          title={t("edit_trip")}
        >
          <div className="space-y-4">
            <div>
              <label
                htmlFor="point"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                {t("point")}
              </label>
              <select
                id="point"
                value={pointId}
                onChange={(e) => setPointId(e.target.value)}
                className="w-full border border-gray-300 rounded-md p-2 text-sm"
              >
                {points?.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.location}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="time"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                {t("time")}
              </label>
              <select
                id="time"
                value={timeId}
                onChange={(e) => setTimeId(e.target.value)}
                className="w-full border border-gray-300 rounded-md p-2 text-sm"
              >
                {times.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.scheduleTime || t.time || t.times || "N/A"}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={handleUpdateTrip}
              className="w-full bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-700"
              disabled={updatePointTime.isPending}
            >
              {updatePointTime.isPending ? t("updating") : t("update")}
            </button>
          </div>
        </Modal>

        {/* Delete Modal */}
        <Modal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          onConfirm={confirmDelete}
          title={t("confirm_delete")}
          message={
            tripToDelete
              ? t("are_you_sure_to_delete_trip", {
                  location: tripToDelete.point.location,
                  time: tripToDelete.time.time || "N/A",
                })
              : t("are_you_sure_to_delete_this_trip")
          }
          isProcessing={deletePointTime.isPending}
        />

        {/* Reset Trips Modal */}
        {/* <Modal
          isOpen={showResetModal}
          onClose={() => setShowResetModal(false)}
          onConfirm={handleResetTrips}
          title={t("confirm_reset_trips")}
          message={t("are_you_sure_to_reset_trips")}
          isProcessing={isDeletingVotes || isCreatingMany}
        /> */}
      </main>
    </div>
  );
}
