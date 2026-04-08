import { collection, addDoc, serverTimestamp, getDocs, query, limit } from 'firebase/firestore';
import { db } from '../firebase';
import { analyzeComplaint } from '../lib/analyzer';
import { KANKAVLI_LOCATIONS } from '../lib/kankavliLocations';

const SEED_COMPLAINTS = [
  {
    description: "Large pothole in the middle of the road, causing traffic issues.",
    areaName: "Kankavli Bus Stand",
    latitude: 16.2736,
    longitude: 73.7124,
    imageUrl: "https://picsum.photos/seed/pothole/800/600"
  },
  {
    description: "Garbage bin overflowing for the last 3 days. Foul smell in the area.",
    areaName: "Kankavli Market Area",
    latitude: 16.2715,
    longitude: 73.7110,
    imageUrl: "https://picsum.photos/seed/garbage/800/600"
  },
  {
    description: "Streetlight is not working since Monday. Very dark at night.",
    areaName: "Station Road",
    latitude: 16.2750,
    longitude: 73.7150,
    imageUrl: "https://picsum.photos/seed/light/800/600"
  }
];

export async function seedComplaints() {
  const q = query(collection(db, 'complaints'), limit(1));
  const snapshot = await getDocs(q);
  
  if (snapshot.empty) {
    console.log("Seeding initial complaints...");
    for (const seed of SEED_COMPLAINTS) {
      const analysis = analyzeComplaint(seed.description);
      await addDoc(collection(db, 'complaints'), {
        ...seed,
        detectedType: analysis.detectedType,
        urgencyScore: analysis.urgencyScore,
        priority: analysis.priority,
        explanation: analysis.explanation,
        status: 'pending',
        createdAt: serverTimestamp()
      });
    }
    console.log("Seeding complete.");
  }
}
