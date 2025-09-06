import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import { firebaseConfig } from './firebaseConfig';

// For React Native Firebase, we don't need to manually initialize the app
// The native modules handle the initialization automatically
// We just need to get the Firestore and Storage instances

// Initialize Firestore
const db = firestore();

// Initialize Storage
const storageInstance = storage();

// Log configuration (without sensitive data)
console.log('Firebase: Firestore instance created:', db);
console.log('Firebase: App name:', db.app.name);
console.log('Firebase: Project ID:', firebaseConfig.projectId);
console.log('Firebase: Storage instance created:', storageInstance);
console.log('Firebase: Storage app name:', storageInstance.app.name);

export { db, storageInstance, firebaseConfig };
export default db;
