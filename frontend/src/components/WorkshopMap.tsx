import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useRef } from "react";
import type { Coordinates } from "../types";

interface WorkshopMapProps {
  title: string;
  destination: Coordinates;
  origin: Coordinates | null;
}

export default function WorkshopMap({ title, destination, origin }: WorkshopMapProps) {
  const mapElement = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mapElement.current) return;

    const points = [destination, ...(origin ? [origin] : [])];
    const map = L.map(mapElement.current, {
      scrollWheelZoom: false,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">colaboradores do OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    const atelierMarker = L.circleMarker([destination.lat, destination.lng], {
      radius: 9,
      color: "#34211b",
      weight: 3,
      fillColor: "#c9795a",
      fillOpacity: 1,
    }).addTo(map);
    const atelierPopup = document.createElement("span");
    atelierPopup.textContent = title;
    atelierMarker.bindPopup(atelierPopup);

    if (origin) {
      const originMarker = L.circleMarker([origin.lat, origin.lng], {
        radius: 7,
        color: "#fffdf9",
        weight: 3,
        fillColor: "#5f86ad",
        fillOpacity: 1,
      }).addTo(map);
      const originPopup = document.createElement("span");
      originPopup.textContent = "Localização aproximada do CEP informado";
      originMarker.bindPopup(originPopup);
    }

    if (points.length > 1) {
      map.fitBounds(L.latLngBounds(points.map(({ lat, lng }) => L.latLng(lat, lng))), {
        padding: [28, 28],
        maxZoom: 14,
      });
    } else {
      map.setView([destination.lat, destination.lng], 14);
    }

    return () => {
      map.remove();
    };
  }, [destination.lat, destination.lng, origin?.lat, origin?.lng, title]);

  return (
    <div
      className="workshop-map"
      ref={mapElement}
      role="region"
      aria-label={`Mapa de ${title}`}
    />
  );
}
