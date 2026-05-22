import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Place } from '../types/travel';

// leaflet 기본 아이콘 경로 수정
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const createNumberedIcon = (num: number) =>
  L.divIcon({
    html: `<div style="
      background: #759AD2;
      color: white;
      border-radius: 50%;
      width: 28px;
      height: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: Gaegu, sans-serif;
      font-weight: 700;
      font-size: 13px;
      border: 2px solid white;
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
    ">${num}</div>`,
    className: '',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });

const FitBounds = ({ places }: { places: Place[] }) => {
  const map = useMap();
  useEffect(() => {
    if (places.length === 0) return;
    const bounds = L.latLngBounds(places.map((p) => [p.lat, p.lng]));
    map.fitBounds(bounds, { padding: [40, 40] });
  }, [places, map]);
  return null;
};

interface TravelMapProps {
  places: Place[];
}

const TravelMap = ({ places }: TravelMapProps) => {
  const center: [number, number] =
    places.length > 0
      ? [places[0].lat, places[0].lng]
      : [35.6762, 139.6503]; // 도쿄 기본 좌표

  const polylinePositions: [number, number][] = places.map((p) => [p.lat, p.lng]);

  return (
    <MapContainer
      center={center}
      zoom={13}
      style={{ width: '100%', height: '100%' }}
      className="rounded-2xl"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {places.length > 0 && <FitBounds places={places} />}
      {polylinePositions.length > 1 && (
        <Polyline
          positions={polylinePositions}
          color="#759AD2"
          weight={3}
          dashArray="8 4"
        />
      )}
      {places.map((place, idx) => (
        <Marker key={place.id} position={[place.lat, place.lng]} icon={createNumberedIcon(idx + 1)}>
          <Popup>
            <div className="font-gaegu">
              <p className="font-bold text-base">{place.name}</p>
              <p className="text-sm text-gray-500">{place.category}</p>
              <p className="text-xs text-gray-400">{place.address}</p>
              {place.entranceFee !== undefined && (
                <p className="text-xs text-gray-500">입장료: {place.entranceFee.toLocaleString()}원</p>
              )}
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default TravelMap;
