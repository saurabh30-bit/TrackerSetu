import React, { useState, useEffect } from 'react';
import { Bell, AlertTriangle, Info, CheckCircle2, Cloud, Wind, Loader2, RefreshCw } from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";
import { cn } from '../lib/utils';

interface WeatherData {
  temperature: string;
  condition: string;
  aqi: number;
  aqiStatus: string;
  recommendation: string;
}

interface Alert {
  type: 'emergency' | 'info' | 'success';
  title: string;
  desc: string;
  time: string;
}

export default function Alerts() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loadingWeather, setLoadingWeather] = useState(false);

  const fetchWeatherAndAlerts = async () => {
    setLoadingWeather(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Provide the current weather, AQI, and any ACTIVE emergency or civic alerts (rainfall, storm, heatwave, maintenance) for Kankavli, Maharashtra, India. If no alerts, return an empty array for alerts. Return as JSON.",
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              temperature: { type: Type.STRING },
              condition: { type: Type.STRING },
              aqi: { type: Type.NUMBER },
              aqiStatus: { type: Type.STRING },
              recommendation: { type: Type.STRING },
              alerts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING, enum: ['emergency', 'info', 'success'] },
                    title: { type: Type.STRING },
                    desc: { type: Type.STRING },
                    time: { type: Type.STRING }
                  },
                  required: ["type", "title", "desc", "time"]
                }
              }
            },
            required: ["temperature", "condition", "aqi", "aqiStatus", "recommendation", "alerts"]
          }
        }
      });
      
      if (response.text) {
        const data = JSON.parse(response.text);
        setWeather({
          temperature: data.temperature,
          condition: data.condition,
          aqi: data.aqi,
          aqiStatus: data.aqiStatus,
          recommendation: data.recommendation
        });
        setAlerts(data.alerts);
      }
    } catch (error) {
      console.error('Error fetching weather:', error);
      // Fallback
      setWeather({
        temperature: "28°C",
        condition: "Partly Cloudy",
        aqi: 42,
        aqiStatus: "Good",
        recommendation: "Perfect for outdoor activities."
      });
      setAlerts([]);
    } finally {
      setLoadingWeather(false);
    }
  };

  useEffect(() => {
    fetchWeatherAndAlerts();
  }, []);

  return (
    <div className="pb-24 animate-in fade-in duration-500">
      <header className="flex items-center gap-2 mb-12">
        <div className="bg-brand-primary p-2 rounded-lg">
          <Bell className="w-5 h-5 text-white" />
        </div>
        <h1 className="text-xl font-bold text-brand-primary tracking-tight">Civic Pulse</h1>
      </header>

      <h2 className="text-4xl font-extrabold text-brand-primary mb-2">Alerts</h2>
      <p className="text-sm text-gray-500 mb-8">Stay updated with the latest civic announcements and emergency alerts.</p>

      {/* Weather & AQI Section */}
      <div className="bg-gradient-to-br from-brand-primary to-brand-secondary p-8 rounded-[40px] text-white mb-10 shadow-xl shadow-brand-primary/20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-3xl" />
        
        <div className="flex justify-between items-start mb-8 relative z-10">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-60 mb-1">Current Environment</p>
            <h3 className="text-2xl font-black">Kankavli, MH</h3>
          </div>
          <button 
            onClick={fetchWeatherAndAlerts}
            disabled={loadingWeather}
            className="p-2 bg-white/10 rounded-xl hover:bg-white/20 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={cn("w-4 h-4", loadingWeather && "animate-spin")} />
          </button>
        </div>

        {loadingWeather ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin opacity-50" />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-6 relative z-10">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                <Cloud className="w-6 h-6" />
              </div>
              <div>
                <p className="text-3xl font-black leading-none mb-1">{weather?.temperature}</p>
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">{weather?.condition}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                <Wind className="w-6 h-6" />
              </div>
              <div>
                <p className="text-3xl font-black leading-none mb-1">{weather?.aqi}</p>
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">AQI: {weather?.aqiStatus}</p>
              </div>
            </div>
            <div className="col-span-2 bg-white/10 p-4 rounded-2xl border border-white/10">
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-60 mb-1">AI Recommendation</p>
              <p className="text-xs font-medium leading-relaxed">{weather?.recommendation}</p>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {alerts.length > 0 ? (
          alerts.map((alert, i) => (
            <div key={i} className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-50 flex gap-4">
              <div className={`w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center ${
                alert.type === 'emergency' ? 'bg-red-50 text-red-500' : 
                alert.type === 'success' ? 'bg-green-50 text-green-500' : 
                'bg-blue-50 text-blue-500'
              }`}>
                {alert.type === 'emergency' ? <AlertTriangle className="w-6 h-6" /> : 
                 alert.type === 'success' ? <CheckCircle2 className="w-6 h-6" /> : 
                 <Info className="w-6 h-6" />}
              </div>
              <div>
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-bold text-brand-primary">{alert.title}</h3>
                  <span className="text-[10px] font-bold text-gray-400 uppercase">{alert.time}</span>
                </div>
                <p className="text-sm text-gray-500 leading-relaxed">{alert.desc}</p>
              </div>
            </div>
          ))
        ) : !loadingWeather && (
          <div className="bg-white p-12 rounded-[40px] text-center border-2 border-dashed border-gray-100 flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-300">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <p className="text-brand-primary font-bold text-lg">No Active Alerts</p>
              <p className="text-sm text-gray-400">Everything seems to be running smoothly in Kankavli.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
