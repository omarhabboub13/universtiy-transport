import { useState, useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";

// Replace with your Mapbox API key
const MAPBOX_API_KEY =
  "pk.eyJ1IjoibW9ra3MiLCJhIjoiY20zdno3MXl1MHozNzJxcXp5bmdvbTllYyJ9.Ed_O6F-c2IZJE9DoCyPZ2Q";
mapboxgl.accessToken = MAPBOX_API_KEY;

interface MapboxHook {
  mapContainer: React.RefObject<HTMLDivElement | null>;
  coordinates: { longitude: string; latitude: string };
  setCoordinates: (coords: { longitude: string; latitude: string }) => void;
}

export const useMapbox = (
  initialCenter: [number, number] = [36.2765, 33.5138],
  initialZoom: number = 10
): MapboxHook => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const marker = useRef<mapboxgl.Marker | null>(null);

  const [coordinates, setCoordinates] = useState<{
    longitude: string;
    latitude: string;
  }>({
    longitude: "",
    latitude: "",
  });

  // ✅ You can use a simple red marker, or customize this
  const createCustomMarker = () => {
    const el = document.createElement("div");
    el.style.backgroundColor = "red";
    el.style.width = "20px";
    el.style.height = "20px";
    el.style.borderRadius = "50%";
    el.style.border = "2px solid white";
    el.style.boxShadow = "0 0 4px rgba(0,0,0,0.5)";
    return el;
  };

  // ✅ Initialize map
  useEffect(() => {
    if (map.current || !mapContainer.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/streets-v11",
      center: initialCenter,
      zoom: initialZoom,
    });

    map.current.addControl(new mapboxgl.NavigationControl(), "top-right");

    // Try getting user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { longitude, latitude } = position.coords;
          map.current!.flyTo({
            center: [longitude, latitude],
            zoom: 14,
          });
          setMarkerAndUpdate([longitude, latitude]);
        },
        (error) => {
          console.error("Error getting location:", error);
        }
      );
    }

    // Add click handler
    map.current.on("click", (e) => {
      setMarkerAndUpdate([e.lngLat.lng, e.lngLat.lat]);
    });

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // ✅ Marker placement
  const setMarkerAndUpdate = (coords: [number, number]) => {
    if (!map.current) return;

    if (marker.current) {
      marker.current.remove();
    }

    marker.current = new mapboxgl.Marker({
      element: createCustomMarker(),
      draggable: true,
    })
      .setLngLat(coords)
      .addTo(map.current);

    setCoordinates({
      longitude: coords[0].toString(),
      latitude: coords[1].toString(),
    });

    marker.current.on("dragend", () => {
      const lngLat = marker.current!.getLngLat();
      setCoordinates({
        longitude: lngLat.lng.toString(),
        latitude: lngLat.lat.toString(),
      });
    });
  };

  // ✅ External coordinate update handler
  const handleCoordinateUpdate = (newCoords: {
    longitude: string;
    latitude: string;
  }) => {
    setCoordinates(newCoords);

    const lng = parseFloat(newCoords.longitude);
    const lat = parseFloat(newCoords.latitude);

    if (!isNaN(lng) && !isNaN(lat) && map.current) {
      if (marker.current) {
        marker.current.setLngLat([lng, lat]);
      } else {
        setMarkerAndUpdate([lng, lat]);
      }
      map.current.flyTo({ center: [lng, lat] });
    }
  };

  return {
    mapContainer,
    coordinates,
    setCoordinates: handleCoordinateUpdate,
  };
};
