import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.markercluster';

// Fix default marker icons under Vite bundling
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
});

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick({
        latitude: Number(e.latlng.lat.toFixed(6)),
        longitude: Number(e.latlng.lng.toFixed(6))
      });
    }
  });
  return null;
}

function Recenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
}

export function LocationPickerMap({ latitude = 28.9845, longitude = 77.7064, onPick }) {
  const position = [latitude || 28.9845, longitude || 77.7064];
  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 h-64 sm:h-72 relative">
      <MapContainer center={position} zoom={12} className="w-full h-full">
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Recenter center={position} />
        <ClickHandler onPick={onPick} />
        <Marker
          position={position}
          draggable
          eventHandlers={{
            dragend: (e) => {
              const ll = e.target.getLatLng();
              onPick({
                latitude: Number(ll.lat.toFixed(6)),
                longitude: Number(ll.lng.toFixed(6))
              });
            }
          }}
        />
      </MapContainer>
    </div>
  );
}

function statusColor(status) {
  if (status === 'Resolved') return '#059669';
  if (status === 'Escalated') return '#dc2626';
  if (status === 'Department Verification Required') return '#d97706';
  if (status === 'In Progress' || status === 'Accepted') return '#0d9488';
  return '#1d4b7d';
}

function ClusterLayer({ markers }) {
  const map = useMap();
  const groupRef = useRef(null);

  useEffect(() => {
    if (!map) return;
    if (groupRef.current) {
      map.removeLayer(groupRef.current);
    }

    const clusterGroup = L.markerClusterGroup({ chunkedLoading: true });
    markers.forEach((item) => {
      const coords = item.location?.coordinates?.coordinates;
      if (!Array.isArray(coords) || coords.length !== 2) return;
      const [lng, lat] = coords;

      const color = statusColor(item.status);
      const icon = L.divIcon({
        className: 'jansamasya-pin',
        html: `<div style="width:16px;height:16px;border-radius:9999px;background:${color};border:2.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8]
      });

      const marker = L.marker([lat, lng], { icon });
      const popupHtml = `
        <div style="min-width:200px;font-family:Inter,sans-serif;">
          <div style="font-size:11px;color:#64748b;font-weight:600;">${item.complaintCode} ${item.isDemoData ? '(DEMO)' : ''}</div>
          <div style="font-size:13px;font-weight:700;color:#0f2942;margin:3px 0;">${item.title}</div>
          <div style="font-size:11px;margin-bottom:4px;">Status: <strong>${item.status}</strong> | Votes: <strong>${item.upvoteCount || 0}</strong></div>
          <div style="font-size:11px;color:#475569;margin-bottom:6px;">${item.location?.district?.nameEn || ''}, ${item.location?.state?.nameEn || ''}</div>
          <a href="/complaints/${item._id}" style="font-size:12px;color:#0d9488;font-weight:600;text-decoration:none;">View full grievance →</a>
        </div>
      `;
      marker.bindPopup(popupHtml);
      clusterGroup.addLayer(marker);
    });

    map.addLayer(clusterGroup);
    groupRef.current = clusterGroup;

    if (markers.length > 0) {
      const bounds = clusterGroup.getBounds();
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 });
      }
    }

    return () => {
      if (groupRef.current) map.removeLayer(groupRef.current);
    };
  }, [map, markers]);

  return null;
}

export function ComplaintsClusterMap({ markers = [], center = [22.9734, 78.6569], zoom = 5, heightClass = 'h-[500px]' }) {
  return (
    <div className={`rounded-xl overflow-hidden border border-slate-200 shadow-sm ${heightClass}`}>
      <MapContainer center={center} zoom={zoom} className="w-full h-full">
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClusterLayer markers={markers} />
      </MapContainer>
    </div>
  );
}
