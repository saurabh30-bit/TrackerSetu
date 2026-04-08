export type Priority = 'High' | 'Medium' | 'Low';
export type ComplaintStatus = 'pending';

export interface AnalysisResult {
  detectedType: string;
  urgencyScore: number;
  priority: Priority;
  explanation: string;
}

export interface Complaint {
  id?: string;
  caseId?: string;
  userName?: string;
  userId?: string;
  isUserReport?: boolean;
  description: string;
  imageUrl: string;
  latitude: number;
  longitude: number;
  areaName: string;
  detectedType: string;
  urgencyScore: number;
  priority: Priority;
  explanation: string;
  status: ComplaintStatus | 'in-progress' | 'resolved' | 'under-review';
  progress?: number;
  createdAt: any; // Firestore Timestamp
}

export interface KankavliLocation {
  name: string;
  lat: number;
  lng: number;
}
