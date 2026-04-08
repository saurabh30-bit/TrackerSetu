import React, { useState } from 'react';
import { User, Settings, Bell, Shield, HelpCircle, LogOut, Edit3, ChevronRight, Check } from 'lucide-react';
import { cn } from '../lib/utils';
import { auth } from '../firebase';
import { signOut, updateProfile } from 'firebase/auth';

export default function Profile() {
  const user = auth.currentUser;
  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState(user?.displayName || '');
  const [isSaving, setIsSaving] = useState(false);

  const menuItems = [
    { icon: User, label: 'Account Settings', color: 'text-blue-600', bg: 'bg-blue-50' },
    { icon: Bell, label: 'Notification Preferences', color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { icon: Shield, label: 'Privacy Policy', color: 'text-blue-800', bg: 'bg-blue-100' },
    { icon: HelpCircle, label: 'Help & Support', color: 'text-brand-primary', bg: 'bg-gray-100' },
  ];

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      await updateProfile(user, { displayName: newName });
      setIsEditing(false);
    } catch (error) {
      console.error('Update profile error:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="pb-24 animate-in fade-in duration-500">
      <header className="flex items-center gap-2 mb-12">
        <div className="bg-brand-primary p-2 rounded-lg">
          <div className="w-5 h-5 border-2 border-white rounded-sm flex items-center justify-center">
            <div className="w-2 h-2 bg-white rounded-full" />
          </div>
        </div>
        <h1 className="text-xl font-bold text-brand-primary tracking-tight">Civic Pulse</h1>
      </header>

      {/* Profile Info */}
      <div className="flex flex-col items-center mb-10">
        <div className="relative mb-6">
          <div className="w-32 h-32 rounded-[40px] overflow-hidden border-4 border-white shadow-xl bg-gray-100">
            <img 
              src={user?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.uid}`} 
              alt="Profile" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="absolute bottom-2 -right-2 w-8 h-8 bg-white rounded-full border-4 border-brand-bg flex items-center justify-center">
            <div className="w-4 h-4 bg-green-500 rounded-full border-2 border-white" />
          </div>
        </div>

        <div className="bg-green-900/90 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg uppercase tracking-widest flex items-center gap-1.5 mb-4">
          <div className="w-3 h-3 bg-green-400 rounded-full flex items-center justify-center">
            <div className="w-1 h-1 bg-white rounded-full" />
          </div>
          Active Resident
        </div>

        {isEditing ? (
          <div className="w-full max-w-xs flex flex-col items-center gap-3 mb-4">
            <input 
              type="text" 
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full bg-white border-2 border-gray-100 rounded-2xl px-4 py-2 text-center font-bold text-brand-primary focus:border-brand-accent outline-none"
              placeholder="Enter your name"
            />
            <div className="flex gap-2">
              <button 
                onClick={handleSaveProfile}
                disabled={isSaving}
                className="bg-brand-accent text-white px-6 py-2 rounded-xl font-bold text-xs flex items-center gap-2 active:scale-95 transition-transform disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : <><Check className="w-3 h-3" /> Save</>}
              </button>
              <button 
                onClick={() => setIsEditing(false)}
                className="bg-gray-100 text-gray-500 px-6 py-2 rounded-xl font-bold text-xs active:scale-95 transition-transform"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <h2 className="text-3xl font-extrabold text-brand-primary mb-1">{user?.displayName || 'Kankavli Citizen'}</h2>
            <p className="text-sm text-gray-400 font-medium mb-8">{user?.email}</p>

            <button 
              onClick={() => setIsEditing(true)}
              className="bg-brand-primary text-white px-8 py-3.5 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-brand-primary/20 active:scale-95 transition-transform"
            >
              <Edit3 className="w-4 h-4" />
              Edit Profile
            </button>
          </>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-12">
        <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-50 flex flex-col items-center text-center">
          <div className="bg-green-50 p-3 rounded-xl mb-4">
            <Shield className="w-6 h-6 text-green-600" />
          </div>
          <span className="text-3xl font-black text-brand-primary mb-1">14</span>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Reports Resolved</span>
        </div>
        
        <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-50 flex flex-col items-center text-center">
          <div className="bg-red-50 p-3 rounded-xl mb-4">
            <Bell className="w-6 h-6 text-red-500" />
          </div>
          <span className="text-3xl font-black text-brand-primary mb-1">03</span>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Pending Alerts</span>
        </div>
      </div>

      {/* Management */}
      <div className="mb-10">
        <h3 className="text-xl font-bold text-brand-primary mb-6">Management</h3>
        <div className="bg-white rounded-[40px] p-4 shadow-sm border border-gray-50 space-y-2">
          {menuItems.map((item, i) => (
            <button 
              key={i}
              className="w-full flex items-center justify-between p-4 rounded-3xl hover:bg-gray-50 transition-colors group"
            >
              <div className="flex items-center gap-4">
                <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", item.bg)}>
                  <item.icon className={cn("w-6 h-6", item.color)} />
                </div>
                <span className="font-bold text-brand-secondary">{item.label}</span>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-brand-primary transition-colors" />
            </button>
          ))}
        </div>
      </div>

      {/* Logout */}
      <button 
        onClick={handleLogout}
        className="w-full bg-red-50 text-red-600 py-6 rounded-[32px] font-bold flex items-center justify-center gap-3 active:scale-[0.98] transition-transform mb-8"
      >
        <LogOut className="w-5 h-5" />
        Logout
      </button>

      <p className="text-center text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">
        App Version 2.4.0 • Kankavli Digital Cell
      </p>
    </div>
  );
}
