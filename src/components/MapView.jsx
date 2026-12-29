import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { useLanguage } from "../i18n/LanguageContext";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(event) {
      onMapClick([event.latlng.lat, event.latlng.lng]);
    },
  });

  return null;
}

function MapViewport({ origin, destination, focusPoint, routeCoordinates }) {
  const map = useMap();

  useEffect(() => {
    if (Array.isArray(routeCoordinates) && routeCoordinates.length >= 2) {
      map.fitBounds(routeCoordinates, { padding: [40, 40] });
      return;
    }

    if (origin && destination) {
      map.fitBounds([origin.coordinates, destination.coordinates], {
        padding: [48, 48],
      });
      return;
    }

    if (focusPoint) {
      map.flyTo(focusPoint, 15, { duration: 1 });
    }
  }, [origin, destination, focusPoint, routeCoordinates, map]);

  return null;
}

export default function MapView({
  origin,
  destination,
  focusPoint,
  routeCoordinates = [],
  onMapClick,
}) {
  const { t } = useLanguage();

  return (
    <div className="h-[340px] w-full overflow-hidden rounded-2xl border border-slate-200 sm:h-[420px] dark:border-slate-700">
      <MapContainer
        center={[23.8103, 90.4125]}
        zoom={12}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickHandler onMapClick={onMapClick} />
        <MapViewport
          origin={origin}
          destination={destination}
          focusPoint={focusPoint}
          routeCoordinates={routeCoordinates}
        />

        {Array.isArray(routeCoordinates) && routeCoordinates.length >= 2 && (
          <Polyline
            positions={routeCoordinates}
            pathOptions={{ color: "#059669", weight: 5, opacity: 0.9 }}
          />
        )}

        {origin && (
          <Marker position={origin.coordinates}>
            <Popup>
              {t.map.originPopup}: {origin.name}
            </Popup>
          </Marker>
        )}

        {destination && (
          <Marker position={destination.coordinates}>
            <Popup>
              {t.map.destPopup}: {destination.name}
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
