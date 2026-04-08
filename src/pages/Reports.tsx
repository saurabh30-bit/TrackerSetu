import React, { useState, useEffect } from 'react';
import { LayoutGrid, CheckCircle2, Clock, MapPin, Maximize2, X, Calendar } from 'lucide-react';
import { Complaint } from '../types/complaint';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { MOCK_REPORTS } from '../lib/mockData';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { KANKAVLI_CENTER } from '../lib/kankavliLocations';
import { auth } from '../firebase';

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

// Controller to handle map centering
function MapController({ center, zoom }: { center: [number, number], zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

interface ReportsProps {
  complaints: Complaint[];
  onViewMap: (complaint: Complaint) => void;
  focusOn?: Complaint | null;
}

export default function Reports({ complaints, onViewMap, focusOn }: ReportsProps) {
  const [filter, setFilter] = useState<'all' | 'active' | 'resolved'>('all');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const user = auth.currentUser;

  const center: [number, number] = focusOn 
    ? [focusOn.latitude, focusOn.longitude] 
    : [KANKAVLI_CENTER.lat, KANKAVLI_CENTER.lng];
  
  const zoom = focusOn ? 18 : 15;

  useEffect(() => {
    if (focusOn) {
      setIsFullscreen(true);
    }
  }, [focusOn]);

  // Combine real complaints with mock reports
  // Filter to show ONLY user's reports and the 2 mock reports
  const allComplaints = [...MOCK_REPORTS, ...complaints]
    .filter(c => {
      const isMock = c.id === 'mock-1' || c.id === 'mock-2';
      const isCurrentUser = c.userId === user?.uid || (c.isUserReport && c.userName === 'Me');
      return isMock || isCurrentUser;
    })
    .map(c => {
      if (c.isUserReport && (c.userName === 'Me' || c.userId === user?.uid)) {
        return { ...c, userName: user?.displayName || 'Me' };
      }
      return c;
    });

  const filteredComplaints = allComplaints.filter(c => {
    if (filter === 'all') return true;
    if (filter === 'active') return c.status === 'in-progress' || c.status === 'pending' || c.status === 'under-review';
    if (filter === 'resolved') return c.status === 'resolved';
    return true;
  });

  const stats = {
    total: allComplaints.length,
    resolved: allComplaints.filter(c => c.status === 'resolved').length,
    communitySaved: "450+"
  };

  return (
    <div className="pb-24 animate-in slide-in-from-bottom-4 duration-500">
      <header className="flex items-center gap-2 mb-8">
        <div className="bg-brand-primary p-2 rounded-lg">
          <LayoutGrid className="w-5 h-5 text-white" />
        </div>
        <h1 className="text-xl font-bold text-brand-primary tracking-tight">Civic Pulse</h1>
      </header>

      {/* Big Map at Top */}
      <div className={cn(
        "relative rounded-[40px] overflow-hidden shadow-2xl mb-10 border-4 border-white transition-all duration-500 z-0",
        isFullscreen ? "fixed inset-0 z-[2000] rounded-none border-0 h-screen w-screen mb-0" : "h-[300px]"
      )}>
        <MapContainer 
          center={center} 
          zoom={zoom} 
          scrollWheelZoom={true}
          className="h-full w-full"
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapController center={center} zoom={zoom} />
          
          {allComplaints.map((complaint) => (
            <Marker 
              key={complaint.id} 
              position={[complaint.latitude, complaint.longitude]}
              icon={icons[complaint.priority] || icons.Low}
            >
              <Popup className="custom-popup">
                <div className="w-48 p-2">
                  <h4 className="font-bold text-sm capitalize mb-1">{complaint.detectedType}</h4>
                  <p className="text-[10px] text-gray-400 font-bold uppercase mb-2">By {complaint.userName}</p>
                  <p className="text-xs text-gray-600 line-clamp-3">{complaint.description}</p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
        
        <div className="absolute top-6 left-6 z-[1000] bg-white/90 backdrop-blur-md px-4 py-2 rounded-full flex items-center gap-2 shadow-lg">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-[10px] font-bold text-brand-primary uppercase tracking-widest">Live Kankavli Map</span>
        </div>

        <button 
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="absolute top-6 right-6 z-[1000] bg-white/90 backdrop-blur-md p-3 rounded-2xl shadow-lg text-brand-primary hover:bg-white transition-colors"
        >
          {isFullscreen ? <X className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
        </button>
      </div>

      <h2 className="text-4xl font-extrabold text-brand-primary mb-2">Community Reports</h2>
      <p className="text-sm text-gray-500 mb-8 leading-relaxed">
        Real-time infrastructure and community reports from across Kankavli.
      </p>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 bg-gray-100 p-1.5 rounded-2xl w-fit">
        {['all', 'active', 'resolved'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab as any)}
            className={cn(
              "px-6 py-2 rounded-xl text-sm font-bold transition-all duration-200",
              filter === tab 
                ? "bg-brand-primary text-white shadow-lg shadow-brand-primary/20" 
                : "text-gray-500 hover:text-brand-primary"
            )}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Report Cards */}
      <div className="space-y-6 mb-10">
        {filteredComplaints.length > 0 ? (
          filteredComplaints.map((report) => (
            <div key={report.id} className="bg-white rounded-[32px] p-6 shadow-sm border border-gray-50">
              <div className="flex gap-4 mb-6">
                <div className="relative shrink-0">
                  <img 
                    src={report.imageUrl} 
                    className="w-20 h-20 rounded-2xl object-cover shadow-md" 
                    alt="" 
                    referrerPolicy="no-referrer" 
                  />
                  <div className={cn(
                    "absolute -top-2 -right-2 w-8 h-8 rounded-full flex items-center justify-center border-2 border-white shadow-sm",
                    report.status === 'resolved' ? "bg-green-500" : "bg-blue-500"
                  )}>
                    {report.status === 'resolved' ? (
                      <CheckCircle2 className="w-4 h-4 text-white" />
                    ) : (
                      <Clock className="w-4 h-4 text-white" />
                    )}
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="text-xl font-bold text-brand-primary leading-tight">{report.detectedType}</h3>
                    <span className="text-red-500 font-black text-sm">{report.urgencyScore}/10</span>
                  </div>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-tighter mb-2">
                    Reported by {report.userName || 'Citizen'} • {report.areaName}
                  </p>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                    <Calendar className="w-3 h-3" />
                    {report.createdAt ? (
                      report.createdAt.toDate ? report.createdAt.toDate().toLocaleString() : new Date(report.createdAt).toLocaleString()
                    ) : 'Just now'}
                  </div>
                  <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed">
                    {report.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                <span className={cn(
                  "text-[10px] font-bold px-3 py-1.5 rounded-lg uppercase tracking-wider",
                  report.status === 'resolved' ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
                )}>
                  {report.status.replace('-', ' ')}
                </span>
                <button 
                  onClick={() => onViewMap(report)}
                  className="flex items-center gap-1 text-gray-400 hover:text-brand-primary transition-colors"
                >
                  <MapPin className="w-3 h-3" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">View Location</span>
                </button>
              </div>

              {report.status === 'in-progress' && (
                <div className="mt-6 space-y-3">
                  <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                    <span className="text-gray-400">Resolution Progress</span>
                    <span className="text-brand-primary">{report.progress || 65}%</span>
                  </div>
                  <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${report.progress || 65}%` }}
                      className="h-full bg-brand-secondary"
                    />
                  </div>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-400 font-medium">No reports found in this category.</p>
          </div>
        )}
      </div>

      {/* Impact Card */}
      <div className="bg-brand-primary rounded-[32px] p-8 text-white mb-10">
        <h3 className="text-xl font-bold mb-8">Community Impact</h3>
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <span className="text-gray-400 font-medium">Total Active Reports</span>
            <span className="text-3xl font-bold">{stats.total}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-400 font-medium">Resolved This Week</span>
            <span className="text-3xl font-bold">{stats.resolved}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
