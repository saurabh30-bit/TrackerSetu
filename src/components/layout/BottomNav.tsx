import React from 'react';
import { Home, ClipboardList, Bell, User } from 'lucide-react';
import { cn } from '../../lib/utils';

interface BottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  isAdmin?: boolean;
}

export default function BottomNav({ activeTab, onTabChange, isAdmin }: BottomNavProps) {
  const tabs = isAdmin ? [
    { id: 'home', label: 'OVERVIEW', icon: Home },
    { id: 'reports', label: 'INCIDENTS', icon: ClipboardList },
    { id: 'alerts', label: 'ALERTS', icon: Bell },
    { id: 'profile', label: 'SETTINGS', icon: User },
  ] : [
    { id: 'home', label: 'HOME', icon: Home },
    { id: 'reports', label: 'REPORTS', icon: ClipboardList },
    { id: 'alerts', label: 'ALERTS', icon: Bell },
    { id: 'profile', label: 'PROFILE', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-3 flex justify-between items-center z-50 pb-safe">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={cn(
              "flex flex-col items-center gap-1 transition-all duration-200",
              isActive ? "text-brand-accent" : "text-gray-400"
            )}
          >
            <div className={cn(
              "p-2 rounded-xl transition-all duration-200",
              isActive && "bg-blue-50"
            )}>
              <Icon className={cn("w-6 h-6", isActive ? "fill-brand-accent/10" : "")} />
            </div>
            <span className="text-[10px] font-bold tracking-wider">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
