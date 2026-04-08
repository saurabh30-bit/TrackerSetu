import { 
  collection, 
  addDoc, 
  serverTimestamp, 
  query, 
  orderBy, 
  onSnapshot,
  getDocFromServer,
  doc
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, auth } from '../firebase.ts';
import { Complaint, AnalysisResult } from '../types/complaint';
import { analyzeComplaint } from '../lib/analyzer';
import { analyzeWithGemini } from './geminiService';

const COMPLAINTS_COLLECTION = 'complaints';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function submitComplaint(
  description: string,
  imageFile: File,
  location: { lat: number; lng: number; areaName: string }
) {
  console.log('Starting complaint submission...');
  
  const submissionPromise = (async () => {
    // 1 & 2. Run Image Upload and AI Analysis in Parallel
    console.log('Starting parallel tasks: Image upload and AI analysis...');
    
    const uploadTask = (async () => {
      let imageUrl = `https://picsum.photos/seed/${Date.now()}/800/600`; // Default fallback
      try {
        const storageRef = ref(storage, `complaints/${Date.now()}_${imageFile.name}`);
        // Add a 10s timeout to the upload itself
        const uploadPromise = uploadBytes(storageRef, imageFile).then(res => getDownloadURL(res.ref));
        const uploadedUrl = await Promise.race([
          uploadPromise,
          new Promise<string>((_, reject) => setTimeout(() => reject(new Error('Upload timeout')), 10000))
        ]);
        imageUrl = uploadedUrl;
        console.log('Image uploaded successfully:', imageUrl);
      } catch (uploadError) {
        console.warn('Image upload failed or timed out, using fallback placeholder:', uploadError);
      }
      return imageUrl;
    })();

    const analysisTask = (async () => {
      let analysis: AnalysisResult | null = null;
      try {
        analysis = await analyzeWithGemini(description, imageFile);
      } catch (e) {
        console.error('Gemini analysis error:', e);
      }
      
      if (!analysis) {
        console.log('Using fallback rule-based analysis.');
        analysis = analyzeComplaint(description);
      } else {
        console.log('AI analysis completed successfully.');
      }
      return analysis;
    })();

    const [imageUrl, analysis] = await Promise.all([uploadTask, analysisTask]);

    // 3. Save to Firestore
    console.log('Saving to Firestore...');
    try {
      const complaintData = {
        description,
        imageUrl,
        latitude: location.lat,
        longitude: location.lng,
        areaName: location.areaName,
        detectedType: analysis.detectedType,
        urgencyScore: analysis.urgencyScore,
        priority: analysis.priority,
        explanation: analysis.explanation || 'No explanation provided.',
        status: 'pending',
        isUserReport: true,
        userName: auth.currentUser?.displayName || 'Me',
        userId: auth.currentUser?.uid,
        createdAt: serverTimestamp()
      };

      const docRef = await addDoc(collection(db, COMPLAINTS_COLLECTION), complaintData);
      console.log('Complaint saved with ID:', docRef.id);
      return docRef.id;
    } catch (firestoreError) {
      console.error('Firestore save failed:', firestoreError);
      throw new Error('Firestore save failed: ' + (firestoreError instanceof Error ? firestoreError.message : String(firestoreError)));
    }
  })();

  try {
    // Global 30-second timeout
    const result = await Promise.race([
      submissionPromise,
      new Promise<never>((_, reject) => 
        setTimeout(() => reject(new Error('Submission timed out after 30 seconds')), 30000)
      )
    ]);
    return result;
  } catch (error) {
    console.error('Submission failed:', error);
    handleFirestoreError(error, OperationType.WRITE, COMPLAINTS_COLLECTION);
  }
}

export function subscribeToComplaints(callback: (complaints: Complaint[]) => void) {
  const q = query(collection(db, COMPLAINTS_COLLECTION), orderBy('createdAt', 'desc'));
  
  return onSnapshot(q, (snapshot) => {
    const complaints = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Complaint));
    callback(complaints);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, COMPLAINTS_COLLECTION);
  });
}

export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
