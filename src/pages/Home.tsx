import React from 'react';
import { Camera, AlertTriangle, ChevronRight, MapPin } from 'lucide-react';
import { Complaint } from '../types/complaint';
import { motion } from 'motion/react';
import { auth } from '../firebase';

interface HomeProps {
  complaints: Complaint[];
  onReportClick: () => void;
}

export default function Home({ complaints, onReportClick }: HomeProps) {
  const user = auth.currentUser;
  const activeReports = complaints.filter(c => 
    (c.userId === user?.uid || c.isUserReport === true) && 
    (c.status === 'in-progress' || c.status === 'pending' || c.status === 'under-review')
  );

  return (
    <div className="pb-24 animate-in fade-in duration-500">
      {/* Header */}
      <header className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-2">
          <div className="bg-brand-primary p-2 rounded-lg">
            <div className="w-5 h-5 border-2 border-white rounded-sm flex items-center justify-center">
              <div className="w-2 h-2 bg-white rounded-full" />
            </div>
          </div>
          <h1 className="text-xl font-bold text-brand-primary tracking-tight">Civic Clarity</h1>
        </div>
        <div className="relative">
          <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-sm bg-gray-100">
            <img 
              src={user?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.uid}`} 
              alt="Avatar" 
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 border-2 border-white rounded-full" />
        </div>
      </header>

      {/* Status */}
      <div className="flex items-center gap-2 mb-2">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
        <span className="text-[10px] font-bold text-green-600 tracking-widest uppercase">System Active</span>
      </div>
      
      <h2 className="text-3xl font-extrabold text-brand-primary mb-1">Hello, {user?.displayName?.split(' ')[0] || 'Citizen'}</h2>
      <p className="text-sm text-gray-500 mb-8">Your city is currently running at 98% efficiency today.</p>

      {/* Action Cards */}
      <div className="grid grid-cols-2 gap-4 mb-10">
        <button 
          onClick={onReportClick}
          className="bg-brand-primary text-white p-6 rounded-3xl flex flex-col gap-4 text-left shadow-xl shadow-brand-primary/10 active:scale-95 transition-transform"
        >
          <div className="bg-white/10 w-10 h-10 rounded-xl flex items-center justify-center">
            <Camera className="w-5 h-5" />
          </div>
          <span className="text-lg font-bold leading-tight">Report New<br />Issue</span>
        </button>
        
        <button className="bg-white border-2 border-red-50 p-6 rounded-3xl flex flex-col gap-4 text-left active:scale-95 transition-transform">
          <div className="bg-red-50 w-10 h-10 rounded-xl flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-red-500" />
          </div>
          <span className="text-lg font-bold leading-tight text-red-600">Emergency<br />Help</span>
        </button>
      </div>

      {/* Active Reports */}
      <section className="mb-10">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-brand-primary">My Recent Reports</h3>
          <button className="text-sm font-bold text-brand-accent">View all</button>
        </div>

        <div className="space-y-4">
          {activeReports.length > 0 ? (
            activeReports.slice(0, 3).map((report) => (
              <div key={report.id} className="bg-white p-5 rounded-3xl shadow-sm border border-gray-50">
                <div className="flex gap-4 mb-4">
                  <img 
                    src={report.imageUrl} 
                    className="w-16 h-16 rounded-2xl object-cover shadow-sm" 
                    alt="" 
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-bold text-lg text-brand-primary truncate">{report.detectedType}</h4>
                      <span className="bg-blue-50 text-blue-700 text-[8px] font-bold px-2 py-1 rounded-md uppercase tracking-wider shrink-0">
                        {report.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight truncate mb-1">
                      Case #{report.caseId || '4492'} • {report.areaName}
                    </p>
                    <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest">
                      {report.createdAt ? (
                        report.createdAt.toDate ? report.createdAt.toDate().toLocaleString() : new Date(report.createdAt).toLocaleString()
                      ) : 'Just now'}
                    </p>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    <span>Resolution Progress</span>
                    <span className="text-brand-accent">{report.progress || 15}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${report.progress || 15}%` }}
                      className="h-full bg-brand-accent"
                    />
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="bg-white p-8 rounded-[32px] text-center border-2 border-dashed border-gray-100 flex flex-col items-center gap-3">
              <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center text-gray-300">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <p className="text-brand-primary font-bold">No Active Reports</p>
                <p className="text-xs text-gray-400">Your submitted reports will appear here.</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* FAB */}
      <button 
        onClick={onReportClick}
        className="fixed bottom-24 right-6 w-14 h-14 bg-brand-primary text-white rounded-2xl shadow-2xl shadow-brand-primary/40 flex items-center justify-center active:scale-90 transition-transform z-40"
      >
        <div className="text-3xl font-light">+</div>
      </button>
    </div>
  );
}
