import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Place } from '../types/travel';

delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;

const createNumberedIcon = (num: number) =>
  L.divIcon({
    html: `<div style="
      background: #759AD2;
      color: white;
      border-radius: 50%;
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: Gaegu, sans-serif;
      font-weight: 700;
      font-size: 14px;
      border: 2.5px solid white;
      box-shadow: 0 2px 8px rgba(117,154,210,0.5);
    ">${num}</div>`,
    className: '',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });

// 한국 영역 판별 (위도 33~39, 경도 124~132)
const isInKorea = (lat: number, lng: number) =>
  lat >= 33 && lat <= 39 && lng >= 124 && lng <= 132;

const FitBounds = ({ places }: { places: Place[] }) => {
  const map = useMap();
  useEffect(() => {
    if (places.length === 0) return;
    const bounds = L.latLngBounds(places.map((p) => [p.lat, p.lng]));
    map.fitBounds(bounds, { padding: [50, 50] });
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
      : [37.5665, 126.9780];

  const useVWorld = places.length === 0 || places.every((p) => isInKorea(p.lat, p.lng));
  const jawgToken = import.meta.env.VITE_JAWG_ACCESS_TOKEN as string | undefined;

  const polylinePositions: [number, number][] = places.map((p) => [p.lat, p.lng]);

  return (
    <MapContainer
      center={center}
      zoom={13}
      style={{ width: '100%', height: '500px' }}
      className="rounded-2xl"
      zoomControl={true}
    >
      {useVWorld ? (
        <TileLayer
          attribution='&copy; <a href="https://www.vworld.kr">VWorld</a>'
          url={`https://api.vworld.kr/req/wmts/1.0.0/${import.meta.env.VITE_VWORLD_API_KEY}/Base/{z}/{y}/{x}.png`}
          maxZoom={18}
          minZoom={7}
        />
      ) : jawgToken ? (
        <TileLayer
          attribution='&copy; <a href="https://jawg.io" target="_blank">Jawg Maps</a> &copy; <a href="https://openstreetmap.org">OpenStreetMap</a> contributors'
          url={`https://tile.jawg.io/jawg-streets/{z}/{x}/{y}{r}.png?access-token=${jawgToken}&lang=ko`}
          maxZoom={22}
        />
      ) : (
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
      )}
      {places.length > 0 && <FitBounds places={places} />}
      {polylinePositions.length > 1 && (
        <Polyline
          positions={polylinePositions}
          color="#759AD2"
          weight={3}
          dashArray="6 5"
          opacity={0.8}
        />
      )}
      {places.map((place, idx) => (
        <Marker key={place.id} position={[place.lat, place.lng]} icon={createNumberedIcon(idx + 1)}>
          <Tooltip direction="top" offset={[0, -16]} opacity={1} permanent={false}>
            <span style={{ fontFamily: 'Gaegu, sans-serif', fontSize: '13px', fontWeight: 700 }}>
              {place.name}
            </span>
          </Tooltip>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default TravelMap;
