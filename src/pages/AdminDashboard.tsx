import React from 'react';
import { Complaint } from '../types/complaint';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  Users, 
  CheckCircle2, 
  AlertCircle, 
  Map as MapIcon, 
  ChevronRight,
  Maximize2,
  Calendar
} from 'lucide-react';
import { cn } from '../lib/utils';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import { KANKAVLI_CENTER } from '../lib/kankavliLocations';
import L from 'leaflet';
import { MOCK_REPORTS } from '../lib/mockData';
import { auth } from '../firebase';

interface AdminDashboardProps {
  complaints: Complaint[];
  onViewMap: (complaint?: Complaint) => void;
}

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

export default function AdminDashboard({ complaints, onViewMap }: AdminDashboardProps) {
  const user = auth.currentUser;

  // Filter to match Reports page: user's reports + 2 mock reports
  const filteredComplaints = [...MOCK_REPORTS, ...complaints]
    .filter(c => {
      const isMock = c.id === 'mock-1' || c.id === 'mock-2';
      const isCurrentUser = c.userId === user?.uid || (c.isUserReport && c.userName === 'Me');
      return isMock || isCurrentUser;
    });

  // Sort filtered complaints by urgency score (descending)
  const sortedComplaints = [...filteredComplaints].sort((a, b) => (b.urgencyScore || 0) - (a.urgencyScore || 0));

  const stats = [
    { label: 'Active Reports', value: filteredComplaints.filter(c => c.status !== 'resolved').length, icon: AlertCircle, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Avg. Resolution', value: '4.2h', icon: TrendingUp, color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'Satisfaction', value: '92%', icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
  ];

  return (
    <div className="space-y-8 pb-10 animate-in fade-in duration-500">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-brand-primary tracking-tight">Executive Summary</h1>
          <p className="text-sm text-gray-500 font-medium uppercase tracking-widest">Real-Time Overview</p>
        </div>
        <div className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
          Live
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-4">
        {stats.map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-4 rounded-[32px] shadow-sm border border-gray-50 flex flex-col items-center text-center"
          >
            <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center mb-3", stat.bg)}>
              <stat.icon className={cn("w-5 h-5", stat.color)} />
            </div>
            <span className="text-2xl font-black text-brand-primary mb-1">{stat.value}</span>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter leading-none">{stat.label}</span>
          </motion.div>
        ))}
      </div>

      {/* Live Incident Feed */}
      <section className="space-y-4">
        <div className="flex justify-between items-end">
          <h2 className="text-xl font-bold text-brand-primary">Live Incident Feed</h2>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Ranked by Urgency</span>
        </div>

        <div className="space-y-4">
          {sortedComplaints.slice(0, 5).map((complaint, i) => (
            <motion.div 
              key={complaint.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-4 rounded-[32px] shadow-sm border border-gray-50 flex gap-4 items-center"
            >
              <img 
                src={complaint.imageUrl} 
                className="w-16 h-16 rounded-2xl object-cover shadow-sm" 
                alt="" 
                referrerPolicy="no-referrer"
              />
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-bold text-brand-primary truncate pr-2">{complaint.detectedType}</h3>
                  <span className={cn(
                    "px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-widest",
                    complaint.priority === 'High' ? "bg-red-100 text-red-600" : "bg-blue-100 text-blue-600"
                  )}>
                    Urgency: {complaint.urgencyScore}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-gray-400 mb-1">
                  <MapIcon className="w-3 h-3" />
                  <span className="text-[10px] font-bold truncate">{complaint.areaName}</span>
                </div>
                <div className="flex items-center gap-1 text-gray-400 mb-3">
                  <Calendar className="w-3 h-3" />
                  <span className="text-[10px] font-bold">
                    {complaint.createdAt ? (
                      complaint.createdAt.toDate ? complaint.createdAt.toDate().toLocaleString() : new Date(complaint.createdAt).toLocaleString()
                    ) : 'Recently'}
                  </span>
                </div>
                <button 
                  onClick={() => onViewMap(complaint)}
                  className="w-full bg-gray-50 hover:bg-gray-100 text-brand-primary text-[10px] font-bold py-2 rounded-xl flex items-center justify-center gap-2 transition-colors"
                >
                  <MapIcon className="w-3 h-3" />
                  Show on Map
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* City Health Map */}
      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-brand-primary">City Health Map</h2>
          <button className="text-brand-primary text-[10px] font-bold uppercase tracking-widest flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            Optimized
          </button>
        </div>

        <div className="relative h-[240px] rounded-[40px] overflow-hidden shadow-xl border-4 border-white">
          <MapContainer 
            center={[KANKAVLI_CENTER.lat, KANKAVLI_CENTER.lng]} 
            zoom={14} 
            scrollWheelZoom={false}
            className="h-full w-full"
            zoomControl={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {filteredComplaints.map((c) => (
              <Marker 
                key={c.id} 
                position={[c.latitude, c.longitude]}
                icon={icons[c.priority] || icons.Low}
              />
            ))}
          </MapContainer>

          <div className="absolute bottom-4 left-4 right-4 z-[1000] bg-white/90 backdrop-blur-md p-4 rounded-[24px] shadow-lg flex justify-between items-center">
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Active Focus</p>
              <p className="text-sm font-bold text-brand-primary">Metropolis Central Zone</p>
            </div>
            <button 
              onClick={() => onViewMap()}
              className="bg-brand-primary text-white px-6 py-2 rounded-xl text-xs font-bold shadow-lg shadow-brand-primary/20 flex items-center gap-2"
            >
              Expand
              <Maximize2 className="w-3 h-3" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
