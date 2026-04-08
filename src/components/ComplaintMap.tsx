import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Complaint } from '../types/complaint';
import { KANKAVLI_CENTER } from '../lib/kankavliLocations';

// Fix for Leaflet default icon issues in React
// @ts-ignore
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
// @ts-ignore
import markerIcon from 'leaflet/dist/images/marker-icon.png';
// @ts-ignore
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

// Custom icons for priorities
const createIcon = (color: string) => new L.Icon({
  iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const icons = {
  High: createIcon('red'),
  Medium: createIcon('orange'),
  Low: createIcon('green'),
};

interface ComplaintMapProps {
  complaints: Complaint[];
}

function RecenterMap({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
}

export default function ComplaintMap({ complaints }: ComplaintMapProps) {
  const [center, setCenter] = useState<[number, number]>([KANKAVLI_CENTER.lat, KANKAVLI_CENTER.lng]);

  return (
    <div className="h-[400px] md:h-[600px] rounded-xl overflow-hidden border border-gray-200 shadow-sm z-0">
      <MapContainer 
        center={center} 
        zoom={15} 
        scrollWheelZoom={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <RecenterMap center={center} />
        {complaints.map((complaint) => (
          <Marker 
            key={complaint.id} 
            position={[complaint.latitude, complaint.longitude]}
            icon={icons[complaint.priority] || icons.Low}
          >
            <Popup className="custom-popup">
              <div className="w-48">
                <img 
                  src={complaint.imageUrl} 
                  alt={complaint.detectedType} 
                  className="w-full h-24 object-cover rounded mb-2"
                  referrerPolicy="no-referrer"
                />
                <h4 className="font-bold text-sm capitalize">{complaint.detectedType}</h4>
                <p className="text-xs text-gray-600 line-clamp-2 mb-1">{complaint.description}</p>
                <div className="flex justify-between items-center mt-2">
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    complaint.priority === 'High' ? 'bg-red-100 text-red-800' : 
                    complaint.priority === 'Medium' ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'
                  }`}>
                    {complaint.priority}
                  </span>
                  <span className="text-[10px] text-gray-400">{complaint.areaName}</span>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
