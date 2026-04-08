import React, { useState, useEffect } from 'react';
import { Complaint } from './types/complaint';
import { subscribeToComplaints, testConnection } from './services/complaintService';
import { seedComplaints } from './services/seedService';
import Home from './pages/Home';
import Reports from './pages/Reports';
import Alerts from './pages/Alerts';
import Profile from './pages/Profile';
import Login from './pages/Login';
import BottomNav from './components/layout/BottomNav';
import ComplaintForm from './components/ComplaintForm';
import { X, Loader2 } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { auth } from './firebase';
import { onAuthStateChanged, User } from 'firebase/auth';

import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<'resident' | 'admin'>(() => {
    return (localStorage.getItem('userRole') as 'resident' | 'admin') || 'resident';
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [showReportForm, setShowReportForm] = useState(false);
  const [mapFocus, setMapFocus] = useState<Complaint | null>(null);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    testConnection();
    seedComplaints();
    
    const unsubscribeComplaints = subscribeToComplaints((data) => {
      setComplaints(data);
    });

    return () => {
      unsubscribeAuth();
      unsubscribeComplaints();
    };
  }, []);

  const handleLogin = (role: 'resident' | 'admin') => {
    setUserRole(role);
    localStorage.setItem('userRole', role);
  };

  const handleViewMap = (complaint?: Complaint) => {
    setMapFocus(complaint || null);
    setActiveTab('reports');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-bg flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-brand-primary animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const renderPage = () => {
    if (userRole === 'admin') {
      switch (activeTab) {
        case 'home':
          return <AdminDashboard complaints={complaints} onViewMap={handleViewMap} />;
        case 'reports':
          return <Reports complaints={complaints} onViewMap={handleViewMap} focusOn={mapFocus} />;
        case 'alerts':
          return <Alerts />;
        case 'profile':
          return <Profile />;
        default:
          return <AdminDashboard complaints={complaints} onViewMap={handleViewMap} />;
      }
    }

    switch (activeTab) {
      case 'home':
        return <Home complaints={complaints} onReportClick={() => setShowReportForm(true)} />;
      case 'reports':
        return <Reports complaints={complaints} onViewMap={handleViewMap} focusOn={mapFocus} />;
      case 'alerts':
        return <Alerts />;
      case 'profile':
        return <Profile />;
      default:
        return <Home complaints={complaints} onReportClick={() => setShowReportForm(true)} />;
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-brand-bg font-sans selection:bg-brand-accent selection:text-white">
        <main className="max-w-md mx-auto px-6 pt-8 pb-32 min-h-screen relative">
          {renderPage()}
        </main>

        <BottomNav 
          activeTab={activeTab} 
          onTabChange={(tab) => {
            setActiveTab(tab);
            setMapFocus(null);
          }} 
          isAdmin={userRole === 'admin'}
        />

        {/* Report Form Modal */}
        {showReportForm && (
          <div className="fixed inset-0 z-[100] bg-brand-primary/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-md rounded-[40px] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-10 duration-500">
              <div className="p-6 flex justify-between items-center border-b border-gray-50">
                <h2 className="text-xl font-bold text-brand-primary">Report New Issue</h2>
                <button 
                  onClick={() => setShowReportForm(false)}
                  className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 max-h-[80vh] overflow-y-auto no-scrollbar">
                <ComplaintForm onSuccess={() => setShowReportForm(false)} />
              </div>
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
