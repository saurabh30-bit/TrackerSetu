import React, { useState, useRef } from 'react';
import { Camera, MapPin, Upload, Loader2, CheckCircle2, AlertCircle, ChevronRight } from 'lucide-react';
import { Button, Input, Textarea, Card } from './ui/Base';
import { KANKAVLI_LOCATIONS } from '../lib/kankavliLocations';
import { submitComplaint } from '../services/complaintService';
import { cn } from '../lib/utils';

interface ComplaintFormProps {
  onSuccess?: () => void;
}

export default function ComplaintForm({ onSuccess }: ComplaintFormProps) {
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number; areaName: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleUseMyLocation = () => {
    setIsLocating(true);
    if (!navigator.geolocation) {
      setMessage({ type: 'error', text: 'Geolocation is not supported by your browser.' });
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          areaName: 'Current Location'
        });
        setIsLocating(false);
      },
      (error) => {
        setMessage({ type: 'error', text: 'Unable to retrieve your location. Please select an area manually.' });
        setIsLocating(false);
      }
    );
  };

  const handleAreaSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = KANKAVLI_LOCATIONS.find(l => l.name === e.target.value);
    if (selected) {
      setLocation({
        lat: selected.lat,
        lng: selected.lng,
        areaName: selected.name
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !image || !location) {
      setMessage({ type: 'error', text: 'Please fill in all required fields.' });
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    try {
      await submitComplaint(description, image, location);
      setMessage({ type: 'success', text: 'Complaint submitted successfully!' });
      // Reset form
      setDescription('');
      setImage(null);
      setPreview(null);
      setLocation(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      
      // Delay closing modal to show success message
      if (onSuccess) {
        setTimeout(onSuccess, 1500);
      }
    } catch (error) {
      console.error('Form submission error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to submit complaint.';
      setMessage({ type: 'error', text: `Error: ${errorMessage}` });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Image Upload */}
      <div className="space-y-3">
        <label className="text-xs font-black text-brand-primary uppercase tracking-widest">Upload Evidence</label>
        <div 
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "relative border-2 border-dashed rounded-[32px] p-4 flex flex-col items-center justify-center cursor-pointer transition-all min-h-[160px]",
            preview ? "border-brand-accent bg-blue-50/30" : "border-gray-200 hover:border-brand-accent hover:bg-gray-50"
          )}
        >
          {preview ? (
            <img src={preview} alt="Preview" className="max-h-48 rounded-2xl shadow-lg" />
          ) : (
            <>
              <div className="bg-gray-100 w-12 h-12 rounded-2xl flex items-center justify-center mb-3">
                <Upload className="w-6 h-6 text-gray-400" />
              </div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Tap to capture photo</p>
            </>
          )}
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleImageChange}
            accept="image/*"
            className="hidden"
            capture="environment"
          />
        </div>
      </div>

      {/* Description */}
      <div className="space-y-3">
        <label className="text-xs font-black text-brand-primary uppercase tracking-widest">Description</label>
        <Textarea 
          placeholder="Describe the issue in detail..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="resize-none rounded-3xl border-gray-200 focus:ring-brand-accent focus:border-brand-accent p-4 text-sm"
          rows={4}
        />
      </div>

      {/* Location */}
      <div className="space-y-3">
        <label className="text-xs font-black text-brand-primary uppercase tracking-widest">Location</label>
        <div className="space-y-3">
          <Button 
            type="button" 
            variant="outline" 
            onClick={handleUseMyLocation}
            disabled={isLocating}
            className="w-full h-12 rounded-2xl gap-2 border-gray-200 font-bold text-brand-secondary"
          >
            {isLocating ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
            Detect My Location
          </Button>
          
          <div className="relative">
            <select 
              onChange={handleAreaSelect}
              value={location?.areaName || ""}
              className="flex h-12 w-full rounded-2xl border border-gray-200 bg-white px-4 py-2 text-sm font-bold text-brand-secondary focus:outline-none focus:ring-2 focus:ring-brand-accent appearance-none"
            >
              <option value="" disabled>Select area manually...</option>
              {KANKAVLI_LOCATIONS.map(loc => (
                <option key={loc.name} value={loc.name}>{loc.name}</option>
              ))}
              {location?.areaName === 'Current Location' && (
                <option value="Current Location">Current Location (Detected)</option>
              )}
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
              <ChevronRight className="w-4 h-4 rotate-90" />
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      {message && (
        <div className={cn(
          "p-4 rounded-2xl flex items-center gap-3 text-sm font-bold animate-in zoom-in-95 duration-200",
          message.type === 'success' ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
        )}>
          {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          {message.text}
        </div>
      )}

      {/* Submit */}
      <Button 
        type="submit" 
        className="w-full h-16 rounded-[32px] text-lg font-black uppercase tracking-widest shadow-xl shadow-brand-accent/20"
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-6 h-6 animate-spin mr-3" />
            Processing...
          </>
        ) : (
          "Submit Report"
        )}
      </Button>
    </form>
  );
}
