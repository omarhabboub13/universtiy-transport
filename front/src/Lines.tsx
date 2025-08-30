import { Edit, Trash2, X, Plus } from "lucide-react";
import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { useLines } from "./hooks/uselines";
import { usePoints } from "./hooks/usepoints";
import { Language } from "./i18n";

interface Point {
  id: string;
  location: string;
  locationX: number;
  locationY: number;
  lineId: string;
}

interface Line {
  id: string;
  name: string;
}

interface PointFormData {
  location: string;
  location_x: string;
  location_y: string;
  lineId: string;
}

const INITIAL_POINT_FORM: PointFormData = {
  location: "",
  location_x: "",
  location_y: "",
  lineId: "",
};

const DAMASCUS_COORDINATES = [37.162, 36.1995] as const;
// const DEFAULT_ZOOM = 12;
const MAPBOX_TOKEN =
  "pk.eyJ1IjoibW9ra3MiLCJhIjoiY20zdno3MXl1MHozNzJxcXp5bmdvbTllYyJ9.Ed_O6F-c2IZJE9DoCyPZ2Q";

// Set Mapbox access token
mapboxgl.accessToken = MAPBOX_TOKEN;

// MapPicker Component
interface MapPickerProps {
  latitude?: number;
  longitude?: number;
  onChange: (lat: number, lng: number) => void;
}

const MapPicker = ({
  latitude: initialLat = 36.1995,
  longitude: initialLng = 37.162,
  onChange,
}: MapPickerProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const marker = useRef<mapboxgl.Marker | null>(null);
  const [zoom] = useState(15);
  const [markerLocation, setMarkerLocation] = useState<[number, number]>([
    initialLng,
    initialLat,
  ]);

  useEffect(() => {
    if (!map.current && mapContainer.current) {
      // Initialize the map
      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: "mapbox://styles/mapbox/streets-v12",
        center: [initialLng, initialLat],
        zoom: zoom,
        attributionControl: false,
      });

      // Add controls
      map.current.addControl(new mapboxgl.NavigationControl());

      // Initialize marker
      marker.current = new mapboxgl.Marker({
        draggable: true,
        color: "#0f766e", // Teal color to match theme
      })
        .setLngLat([initialLng, initialLat])
        .addTo(map.current);

      // Update marker location when dragging
      marker.current.on("dragend", () => {
        const lngLat = marker.current?.getLngLat();
        if (lngLat) {
          setMarkerLocation([lngLat.lng, lngLat.lat]);
          onChange(lngLat.lat, lngLat.lng);
        }
      });

      // Place a marker at the clicked location
      map.current.on("click", (e) => {
        const { lng, lat } = e.lngLat;
        marker.current?.setLngLat([lng, lat]);
        setMarkerLocation([lng, lat]);
        onChange(lat, lng);
      });
    }

    // Cleanup function
    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, []);

  // Update marker position when props change
  useEffect(() => {
    if (
      map.current &&
      marker.current &&
      (Math.abs(initialLat - markerLocation[1]) > 0.0001 ||
        Math.abs(initialLng - markerLocation[0]) > 0.0001)
    ) {
      marker.current.setLngLat([initialLng, initialLat]);
      map.current.setCenter([initialLng, initialLat]);
      setMarkerLocation([initialLng, initialLat]);
    }
  }, [initialLat, initialLng, markerLocation]);

  return (
    <div className="space-y-2">
      <div className="relative h-[300px] rounded-xl overflow-hidden border-2 border-gray-200 hover:border-teal-400 transition-colors">
        <div ref={mapContainer} className="w-full h-full" />
      </div>
      <div className="flex justify-between text-sm text-gray-500 px-1">
        <span>Latitude: {markerLocation[1].toFixed(6)}</span>
        <span>Longitude: {markerLocation[0].toFixed(6)}</span>
      </div>
    </div>
  );
};

const Modal = ({
  isOpen,
  onClose,
  title,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) => {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={modalRef}
        className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6 z-10 border border-gray-200 transform transition-all duration-200 scale-100"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 id="modal-title" className="text-lg font-semibold text-gray-900">
            {title}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-100 transition-colors"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

const LanguageSelector = ({
  currentLanguage,
  onChange,
  languages,
}: {
  currentLanguage: string;
  onChange: (langCode: string) => void;
  languages: Language[];
}) => (
  <select
    value={currentLanguage}
    onChange={(e) => onChange(e.target.value)}
    className="appearance-none bg-teal-500 text-white text-sm font-medium rounded-md px-3 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-teal-300 focus:ring-opacity-50 border border-teal-400 hover:bg-teal-400 transition-colors duration-200 cursor-pointer"
    aria-label="Select language"
  >
    {languages.map((lang) => (
      <option
        key={lang.code}
        value={lang.code}
        className="bg-white text-teal-700"
      >
        {lang.name}
      </option>
    ))}
  </select>
);

const ActionButton = ({
  onClick,
  icon: Icon,
  title,
  variant = "primary",
  size = "medium",
}: {
  onClick: () => void;
  icon: React.ComponentType<{ size?: number }>;
  title: string;
  variant?: "primary" | "edit" | "delete";
  size?: "small" | "medium";
}) => {
  const baseClasses =
    "rounded-full transition-colors duration-200 flex items-center justify-center";
  const sizeClasses = size === "small" ? "p-1.5" : "p-2";

  const variantClasses = {
    primary: "bg-white text-teal-600 hover:bg-teal-50",
    edit: "text-teal-600 hover:text-teal-800 hover:bg-teal-100",
    delete: "text-red-500 hover:text-red-700 hover:bg-red-100",
  };

  return (
    <button
      onClick={onClick}
      className={`${baseClasses} ${sizeClasses} ${variantClasses[variant]}`}
      title={title}
      aria-label={title}
    >
      <Icon size={18} />
    </button>
  );
};

interface ConfirmModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  message: string;
  isDeleting?: boolean;
  title?: string;
}

const ConfirmModal = ({
  isOpen,
  onCancel,
  onConfirm,
  message,
  isDeleting = false,
  title = "Confirm Delete",
}: ConfirmModalProps) => {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isDeleting) onCancel();
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onCancel, isDeleting]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center items-center bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      aria-busy={isDeleting}
      ref={modalRef}
      onClick={() => !isDeleting && onCancel()}
    >
      <div
        className="bg-white rounded-lg shadow-lg p-6 w-11/12 max-w-md relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Icon */}
        <div className="flex justify-center mb-4">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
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
          </div>
        </div>

        {/* Title */}
        <h3
          id="confirm-modal-title"
          className="text-xl font-semibold text-center mb-2 text-gray-900"
        >
          {title}
        </h3>

        {/* Message */}
        <p className="text-center mb-6 text-sm text-gray-700">{message}</p>

        {/* Buttons */}
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
};

const LinePointsPage = ({ Languages }: { Languages: Language[] }) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const { lines, createLine, updateLine, deleteLine } = useLines();
  const { points, createPoint, updatePoint, deletePoint } = usePoints();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  // const [deleteLabel, setDeleteLabel] = useState("");
  // const [onDeleteConfirm, setOnDeleteConfirm] = useState<(() => void) | null>(
  //   null
  // );
  // const [onConfirmDelete, setOnConfirmDelete] = useState<
  //   (() => Promise<void>) | null
  // >(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteTargetType, setDeleteTargetType] = useState<
    "line" | "point" | null
  >(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deleteTargetName, setDeleteTargetName] = useState<string>("");

  const [showLineModal, setShowLineModal] = useState(false);
  const [showPointModal, setShowPointModal] = useState(false);
  const [editLine, setEditLine] = useState<Line | null>(null);
  const [editPoint, setEditPoint] = useState<Point | null>(null);
  const [lineName, setLineName] = useState("");
  const [currentLanguage, setCurrentLanguage] = useState(i18n.language);
  const [pointForm, setPointForm] = useState<PointFormData>(INITIAL_POINT_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mapCoordinates, setMapCoordinates] = useState<{
    lat: number;
    lng: number;
  }>({
    lat: DAMASCUS_COORDINATES[1],
    lng: DAMASCUS_COORDINATES[0],
  });

  const memoizedLines = useMemo(() => lines || [], [lines]);
  const memoizedPoints = useMemo(() => points || [], [points]);

  const lineNameInputRef = useRef<HTMLInputElement>(null);
  const pointLocationInputRef = useRef<HTMLInputElement>(null);
  const openDeleteModal = (
    type: "line" | "point",
    id: string,
    name: string
  ) => {
    setDeleteTargetType(type);
    setDeleteTargetId(id);
    setDeleteTargetName(name);
    setShowDeleteModal(true);
  };

  const changeLanguage = useCallback(
    (langCode: string) => {
      i18n.changeLanguage(langCode);
      setCurrentLanguage(langCode);
    },
    [i18n]
  );

  const handleCloseLineModal = useCallback(() => {
    setShowLineModal(false);
    setEditLine(null);
    setLineName("");
  }, []);
  const handleConfirmDelete = async () => {
    if (!deleteTargetId || !deleteTargetType) return;
    setIsDeleting(true);
    try {
      if (deleteTargetType === "line") {
        await deleteLine(deleteTargetId);
        toast.success("Line deleted successfully");
      } else if (deleteTargetType === "point") {
        await deletePoint(deleteTargetId);
        toast.success("Point deleted successfully");
      }
      setShowDeleteModal(false);
    } catch {
      toast.error("Delete failed");
    } finally {
      setIsDeleting(false);
    }
  };

  const resetPointForm = useCallback(() => {
    setEditPoint(null);
    setPointForm(INITIAL_POINT_FORM);
  }, []);

  const handleLineSubmit = useCallback(async () => {
    if (!lineName.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      if (editLine) {
        await updateLine({
          id: editLine.id.toString(),
          payload: { name: lineName.trim() },
        });
        toast.success(t("line updated successfully"));
      } else {
        await createLine({ name: lineName.trim() });
        toast.success(t("line added successfully"));
      }
      handleCloseLineModal();
    } catch (error) {
      toast.error(t("operation failed"));
    } finally {
      setIsSubmitting(false);
    }
  }, [
    lineName,
    editLine,
    updateLine,
    createLine,
    t,
    handleCloseLineModal,
    isSubmitting,
  ]);
  const handleDeleteLineClick = (lineId: string, lineName: string) => {
    openDeleteModal("line", lineId, lineName);
  };

  const handleDeletePointClick = (pointId: string, location: string) => {
    openDeleteModal("point", pointId, location);
  };

  const validatePointForm = useCallback(() => {
    const errors: string[] = [];
    if (!pointForm.location.trim()) errors.push(t("location name required"));
    if (!pointForm.location_x || isNaN(parseFloat(pointForm.location_x)))
      errors.push(t("valid longitude required"));
    if (!pointForm.location_y || isNaN(parseFloat(pointForm.location_y)))
      errors.push(t("valid latitude required"));
    if (!pointForm.lineId) errors.push(t("line selection required"));
    return errors;
  }, [pointForm, t]);

  const handlePointSubmit = useCallback(async () => {
    const errors = validatePointForm();
    if (errors.length > 0 || isSubmitting) {
      if (errors.length > 0) {
        toast.error(errors.join(", "));
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const pointData = {
        location: pointForm.location.trim(),
        locationX: parseFloat(pointForm.location_x),
        locationY: parseFloat(pointForm.location_y),
        lineId: pointForm.lineId,
      };

      if (editPoint) {
        await updatePoint({ id: editPoint.id, payload: pointData });
        toast.success(t("point updated successfully"));
      } else {
        await createPoint(pointData);
        toast.success(t("point added successfully"));
      }

      resetPointForm();
      setShowPointModal(false);
    } catch (error) {
      toast.error(t("operation failed"));
    } finally {
      setIsSubmitting(false);
    }
  }, [
    pointForm,
    editPoint,
    updatePoint,
    createPoint,
    t,
    resetPointForm,
    validatePointForm,
    isSubmitting,
  ]);

  const handleEditLine = useCallback((line: any) => {
    setEditLine({ ...line, id: line._id });
    setLineName(line.name);
    setShowLineModal(true);
  }, []);

  const handleEditPoint = useCallback((point: any) => {
    setEditPoint({
      id: point._id,
      location: point.location,
      locationX: point.locationX,
      locationY: point.locationY,
      lineId: point.lineId,
    });
    setMapCoordinates({
      lat: point.locationY,
      lng: point.locationX,
    });
    setShowPointModal(true);
  }, []);

  // Handle map coordinate changes
  const handleMapCoordinateChange = useCallback((lat: number, lng: number) => {
    setMapCoordinates({ lat, lng });
    setPointForm((prev) => ({
      ...prev,
      location_x: lng.toString(),
      location_y: lat.toString(),
    }));
  }, []);

  // Auto-focus inputs when modals open
  useEffect(() => {
    if (showLineModal && lineNameInputRef.current) {
      lineNameInputRef.current.focus();
    }
  }, [showLineModal]);

  useEffect(() => {
    if (showPointModal && pointLocationInputRef.current) {
      pointLocationInputRef.current.focus();
    }
  }, [showPointModal]);

  // Initialize point form with coordinates when editing
  useEffect(() => {
    if (editPoint && showPointModal) {
      setPointForm((prev) => ({
        ...prev,
        location: editPoint.location,
        location_x: editPoint.locationX.toString(),
        location_y: editPoint.locationY.toString(),
        lineId: editPoint.lineId,
      }));
      setMapCoordinates({
        lat: editPoint.locationY,
        lng: editPoint.locationX,
      });
    }
  }, [editPoint, showPointModal]);

  const renderLinesTable = useMemo(
    () => (
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600 border-b">
            <tr>
              <th className="px-6 py-3 text-center font-medium">{t("name")}</th>
              <th className="px-6 py-3 text-center font-medium">
                {t("Actions")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {memoizedLines.length ? (
              memoizedLines.map((line) => (
                <tr
                  key={line._id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-6 py-4 text-center font-medium">
                    {line.name}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex justify-center items-center gap-2">
                      <ActionButton
                        onClick={() => handleEditLine(line)}
                        icon={Edit}
                        title={t("edit")}
                        variant="edit"
                        size="small"
                      />
                      <ActionButton
                        onClick={() =>
                          handleDeleteLineClick(line._id, line.name)
                        }
                        icon={Trash2}
                        title={t("delete")}
                        variant="delete"
                        size="small"
                      />
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={2}
                  className="text-center text-gray-500 italic py-8"
                >
                  {t("noLines")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    ),
    [memoizedLines, t, handleDeleteLineClick, handleEditLine]
  );

  const renderPointsTable = useMemo(
    () => (
      <div className="overflow-x-auto">
        <table className="min-w-full table-auto">
          <thead>
            <tr className="bg-gray-50 text-gray-700 border-b border-gray-200">
              <th className="px-6 py-4 text-center font-semibold text-sm uppercase tracking-wide">
                {t("location")}
              </th>
              <th className="px-6 py-4 text-center font-semibold text-sm uppercase tracking-wide">
                {t("line")}
              </th>
              <th className="px-6 py-4 text-center font-semibold text-sm uppercase tracking-wide">
                {t("Actions")}
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200 text-gray-700">
            {memoizedPoints.length ? (
              memoizedPoints.map((point) => (
                <tr
                  key={point._id}
                  className="hover:bg-teal-50 transition-colors duration-150"
                >
                  <td className="px-6 py-4 text-center font-medium text-gray-900">
                    <span
                      className="truncate max-w-xs block"
                      title={point.location}
                    >
                      {point.location}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center text-gray-600">
                    <span className="truncate max-w-xs block">
                      {memoizedLines.find((l) => l._id === point.lineId)
                        ?.name || t("unknown")}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center items-center gap-2">
                      <ActionButton
                        onClick={() => handleEditPoint(point)}
                        icon={Edit}
                        title={t("edit")}
                        variant="edit"
                      />
                      <ActionButton
                        onClick={() =>
                          handleDeletePointClick(point._id, point.location)
                        }
                        icon={Trash2}
                        title={t("delete")}
                        variant="delete"
                      />
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={3}
                  className="text-center text-gray-500 italic py-8"
                >
                  {t("noPoints")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    ),
    [memoizedPoints, memoizedLines, t, handleDeletePointClick, handleEditPoint]
  );

  return (
    <div className="min-h-screen bg-gray-50" dir={i18n.dir()}>
      <header className="bg-gradient-to-r from-teal-600 to-teal-700 text-white py-4 shadow-lg">
        <div className="max-w-5xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <img
              src="../logo-wide-ar.png"
              alt="TransitHub Logo"
              className="h-10 w-auto object-contain cursor-pointer hover:opacity-90 transition-opacity"
              onClick={() => navigate("/")}
            />
            <h1 className="text-3xl font-bold whitespace-nowrap">
              {t("linesPoints")}
            </h1>
          </div>
          <LanguageSelector
            currentLanguage={currentLanguage}
            onChange={changeLanguage}
            languages={Languages}
          />
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-10 space-y-10">
        {/* Lines Section */}
        <section className="bg-white rounded-2xl shadow-lg border border-gray-200">
          <div className="bg-gradient-to-r from-teal-500 to-teal-700 text-white py-5 px-6 flex justify-between items-center rounded-t-2xl">
            <h2 className="text-lg font-semibold">{t("lines")}</h2>
            <button
              onClick={() => {
                setEditLine(null);
                setLineName("");
                setShowLineModal(true);
              }}
              className="bg-white text-teal-600 px-4 py-2 rounded-md shadow-sm hover:bg-teal-50 transition duration-150 flex items-center"
            >
              <Plus className="w-5 h-5 mr-1" />
              {t("addLine")}
            </button>
          </div>
          {renderLinesTable}
        </section>

        {/* Points Section */}
        <section className="bg-white rounded-2xl shadow-lg border border-gray-200">
          <div className="bg-gradient-to-r from-teal-500 to-teal-700 text-white py-5 px-6 flex justify-between items-center rounded-t-2xl">
            <h2 className="text-lg font-semibold">{t("points")}</h2>
            <button
              onClick={() => {
                setEditLine(null);
                setLineName("");
                setShowPointModal(true);
              }}
              className="bg-white text-teal-600 px-4 py-2 rounded-md shadow-sm hover:bg-teal-50 transition duration-150 flex items-center"
            >
              <Plus className="w-5 h-5 mr-1" />
              {t("addPoint")}
            </button>
          </div>
          {renderPointsTable}
        </section>

        {/* Line Modal */}
        <Modal
          isOpen={showLineModal}
          onClose={handleCloseLineModal}
          title={editLine ? t("editLine") : t("addLine")}
        >
          <div className="space-y-4">
            <input
              ref={lineNameInputRef}
              type="text"
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-teal-400"
              value={lineName}
              onChange={(e) => setLineName(e.target.value)}
              placeholder={t("lineName")}
              onKeyDown={(e) => e.key === "Enter" && handleLineSubmit()}
            />
            <div className="flex justify-end space-x-2">
              <button
                onClick={handleCloseLineModal}
                className="px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-100 transition-colors"
                disabled={isSubmitting}
              >
                {t("cancel")}
              </button>
              <button
                onClick={handleLineSubmit}
                disabled={isSubmitting || !lineName.trim()}
                className="px-4 py-2 rounded-md bg-teal-600 text-white hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? t("saving") : editLine ? t("update") : t("add")}
              </button>
            </div>
          </div>
        </Modal>

        {/* Point Modal */}
        <Modal
          isOpen={showPointModal}
          onClose={() => {
            setShowPointModal(false);
            resetPointForm();
          }}
          title={editPoint ? t("editPoint") : t("addPoint")}
        >
          <div className="space-y-4">
            <input
              ref={pointLocationInputRef}
              type="text"
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-teal-400"
              value={pointForm.location}
              onChange={(e) =>
                setPointForm({ ...pointForm, location: e.target.value })
              }
              placeholder={t("location")}
            />

            {/* Map Section */}
            <div>
              <MapPicker
                latitude={mapCoordinates.lat}
                longitude={mapCoordinates.lng}
                onChange={handleMapCoordinateChange}
              />
            </div>

            <select
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-teal-400"
              value={pointForm.lineId}
              onChange={(e) =>
                setPointForm({ ...pointForm, lineId: e.target.value })
              }
            >
              <option value="">{t("selectLine")}</option>
              {memoizedLines.map((line) => (
                <option key={line._id} value={line._id}>
                  {line.name}
                </option>
              ))}
            </select>
          </div>
          <div className="mt-6 flex justify-end space-x-2">
            <button
              onClick={() => {
                setShowPointModal(false);
                resetPointForm();
              }}
              className="px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-100 transition-colors"
              disabled={isSubmitting}
            >
              {t("cancel")}
            </button>
            <button
              onClick={handlePointSubmit}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-md bg-teal-600 text-white hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? t("saving") : editPoint ? t("update") : t("add")}
            </button>
          </div>
        </Modal>
        <ConfirmModal
          isOpen={showDeleteModal}
          onCancel={() => setShowDeleteModal(false)}
          onConfirm={handleConfirmDelete}
          message={`Are you sure you want to delete "${deleteTargetName}"?`}
          isDeleting={isDeleting}
        />
      </main>
    </div>
  );
};

export default LinePointsPage;
