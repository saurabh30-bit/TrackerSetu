import React, { useState } from 'react';
import { auth } from '../firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { Shield, Loader2 } from 'lucide-react';

export default function Login({ onLogin }: { onLogin: (role: 'resident' | 'admin') => void }) {
  const [isLoggingIn, setIsLoggingIn] = useState<'resident' | 'admin' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleLogin = async (role: 'resident' | 'admin') => {
    if (isLoggingIn) return;
    
    setIsLoggingIn(role);
    setError(null);
    const provider = new GoogleAuthProvider();
    
    try {
      await signInWithPopup(auth, provider);
      onLogin(role);
    } catch (err: any) {
      console.error('Login error:', err);
      if (err.code === 'auth/popup-closed-by-user') {
        setError('Login cancelled. Please try again.');
      } else if (err.code === 'auth/cancelled-popup-request') {
        // Ignore
      } else {
        setError('An error occurred during login. Please check if popups are enabled.');
      }
    } finally {
      setIsLoggingIn(null);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-md space-y-8 text-center">
        <div className="flex flex-col items-center">
          <div className="bg-brand-primary p-4 rounded-[32px] shadow-xl shadow-brand-primary/20 mb-6">
            <Shield className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-black text-brand-primary tracking-tight mb-2">Civic Pulse</h1>
          <p className="text-gray-500 font-medium">Kankavli Smart City Initiative</p>
        </div>

        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-50 space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-brand-primary">Welcome Back</h2>
            <p className="text-sm text-gray-500">Choose your access level to continue.</p>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => handleGoogleLogin('resident')}
              disabled={!!isLoggingIn}
              className="w-full bg-white border-2 border-gray-100 hover:border-brand-accent hover:bg-gray-50 text-brand-primary font-bold py-4 px-6 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoggingIn === 'resident' ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <img 
                  src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" 
                  alt="Google" 
                  className="w-5 h-5"
                />
              )}
              {isLoggingIn === 'resident' ? 'Connecting...' : 'Resident Login'}
            </button>

            <button
              onClick={() => handleGoogleLogin('admin')}
              disabled={!!isLoggingIn}
              className="w-full bg-brand-primary text-white font-bold py-4 px-6 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-brand-primary/20"
            >
              {isLoggingIn === 'admin' ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Shield className="w-5 h-5" />
              )}
              {isLoggingIn === 'admin' ? 'Connecting...' : 'Admin Login'}
            </button>

            {error && (
              <p className="text-xs text-red-500 font-bold animate-in fade-in slide-in-from-top-1">
                {error}
              </p>
            )}
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-4 text-gray-400 font-bold tracking-widest">Secure Access</span>
            </div>
          </div>

          <p className="text-[10px] text-gray-400 font-medium leading-relaxed">
            By continuing, you agree to our Terms of Service and Privacy Policy. 
            Your data is secured by Firebase Authentication.
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 text-gray-400">
          <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
          <span className="text-[10px] font-bold uppercase tracking-widest">System Online</span>
        </div>
      </div>
    </div>
  );
}
