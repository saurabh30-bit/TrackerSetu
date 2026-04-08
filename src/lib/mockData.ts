import { Complaint } from '../types/complaint';

export const MOCK_REPORTS: Complaint[] = [
  {
    id: 'mock-1',
    caseId: 'KNK-8821',
    userName: 'Rohit Naik',
    isUserReport: false,
    description: 'Large pothole in the middle of the road near the railway station. Dangerous for two-wheelers at night.',
    imageUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&q=80&w=800',
    latitude: 16.2739,
    longitude: 73.7124,
    areaName: 'Station Road',
    detectedType: 'Road Damage',
    urgencyScore: 9,
    priority: 'High',
    explanation: 'The pothole is deep and located on a high-traffic road, posing a significant safety risk.',
    status: 'in-progress',
    progress: 45,
    createdAt: { seconds: Date.now() / 1000 - 86400 * 2 } // 2 days ago
  },
  {
    id: 'mock-2',
    caseId: 'KNK-9902',
    userName: 'Parth Gawas',
    isUserReport: false,
    description: 'Garbage bins are overflowing and trash is spreading on the sidewalk. Foul smell in the area.',
    imageUrl: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&q=80&w=800',
    latitude: 16.2715,
    longitude: 73.7150,
    areaName: 'Market Area',
    detectedType: 'Waste Management',
    urgencyScore: 7,
    priority: 'Medium',
    explanation: 'Overflowing garbage is a health hazard and attracts stray animals.',
    status: 'pending',
    progress: 0,
    createdAt: { seconds: Date.now() / 1000 - 3600 * 5 } // 5 hours ago
  }
];
