import { db } from '../config/firebase';
import { createEvent } from '../types';
import storageService from './storageService';

// Collection name for events
const EVENTS_COLLECTION = 'events';

// Helper function to convert Firebase Timestamps to JavaScript Date objects
const convertTimestamps = (data) => {
  return {
    ...data,
    eventDate: data.eventDate?.toDate ? data.eventDate.toDate() : data.eventDate,
    createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt,
    updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : data.updatedAt
  };
};

/**
 * Firestore service for handling event CRUD operations
 */
class FirestoreService {
  /**
   * Add a new event to Firestore
   * @param {Object} eventData - Event data to save
   * @returns {Promise<Object>} - Created event with ID
   */
  async addEvent(eventData) {
    try {
      console.log('FirestoreService: addEvent called with data:', eventData);
      let processedEventFile = eventData.eventFile;

      // If eventFile is a local file, upload it to Firebase Storage
      if (eventData.eventFile && storageService.isLocalFileURI(eventData.eventFile.uri)) {
        console.log('FirestoreService: Uploading file to Firebase Storage...');
        console.log('FirestoreService: Event file:', eventData.eventFile);
        
        try {
          // Test storage connection first
          const storageConnected = await storageService.testStorageConnection();
          if (!storageConnected) {
            console.warn('FirestoreService: Firebase Storage is not accessible, saving event without file');
            processedEventFile = null;
          } else {
            const downloadURL = await storageService.uploadFile(eventData.eventFile, 'events');
            processedEventFile = {
              ...eventData.eventFile,
              uri: downloadURL,
              firebaseURL: downloadURL
            };
            console.log('FirestoreService: File uploaded successfully:', downloadURL);
            console.log('FirestoreService: Processed event file:', processedEventFile);
          }
        } catch (uploadError) {
          console.error('FirestoreService: File upload failed:', uploadError);
          console.warn('FirestoreService: Saving event without file due to upload failure');
          processedEventFile = null;
        }
      } else {
        console.log('FirestoreService: No file to upload or file is not local');
        console.log('FirestoreService: Event file:', eventData.eventFile);
      }

      // Don't include the id field when adding to Firestore
      // Let Firestore generate the document ID
      const eventDataWithoutId = {
        eventName: eventData.eventName || '',
        eventDate: eventData.eventDate || new Date(),
        eventType: eventData.eventType || 'Image',
        eventFile: processedEventFile,
        attendees: eventData.attendees || [],
        eventWebLink: eventData.eventWebLink || '',
        assignedImage: eventData.assignedImage || null,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      console.log('FirestoreService: Saving event data to Firestore:', eventDataWithoutId);
      const docRef = await db.collection(EVENTS_COLLECTION).add(eventDataWithoutId);
      console.log('FirestoreService: Event saved with ID:', docRef.id);
      
      return {
        id: docRef.id,
        ...eventDataWithoutId
      };
    } catch (error) {
      console.error('Error adding event:', error);
      throw new Error('Failed to add event');
    }
  }

  /**
   * Get all events from Firestore
   * @returns {Promise<Array>} - Array of events
   */
  async getAllEvents() {
    try {
      console.log('getAllEvents: Starting to fetch from Firestore...');
      console.log('getAllEvents: Collection name:', EVENTS_COLLECTION);
      
      const snapshot = await db.collection(EVENTS_COLLECTION)
        .orderBy('createdAt', 'desc')
        .get();
      
      console.log('getAllEvents: Snapshot size:', snapshot.size);
      console.log('getAllEvents: Snapshot empty:', snapshot.empty);
      
      const events = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        console.log('getAllEvents: Processing doc:', doc.id, data);
        events.push({
          id: doc.id,
          ...convertTimestamps(data)
        });
      });
      
      console.log('getAllEvents: Final events array:', events);
      return events;
    } catch (error) {
      console.error('getAllEvents: Error fetching events:', error);
      throw new Error('Failed to fetch events');
    }
  }

  /**
   * Get a single event by ID
   * @param {string} eventId - Event ID
   * @returns {Promise<Object|null>} - Event data or null if not found
   */
  async getEventById(eventId) {
    try {
      const doc = await db.collection(EVENTS_COLLECTION).doc(eventId).get();
      
      if (doc.exists) {
        const data = doc.data();
        return {
          id: doc.id,
          ...convertTimestamps(data)
        };
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching event:', error);
      throw new Error('Failed to fetch event');
    }
  }

  /**
   * Update an existing event
   * @param {string} eventId - Event ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} - Updated event data
   */
  async updateEvent(eventId, updateData) {
    try {
      const eventRef = db.collection(EVENTS_COLLECTION).doc(eventId);
      
      // First check if the document exists
      const doc = await eventRef.get();
      if (!doc.exists) {
        throw new Error(`Event with ID ${eventId} not found`);
      }

      let processedUpdateData = { ...updateData };

      // If eventFile is being updated and it's a local file, upload it to Firebase Storage
      if (updateData.eventFile && storageService.isLocalFileURI(updateData.eventFile.uri)) {
        console.log('Uploading updated file to Firebase Storage...');
        const downloadURL = await storageService.uploadFile(updateData.eventFile, 'events');
        processedUpdateData.eventFile = {
          ...updateData.eventFile,
          uri: downloadURL,
          firebaseURL: downloadURL
        };
        console.log('Updated file uploaded successfully:', downloadURL);
      }
      
      const updatePayload = {
        ...processedUpdateData,
        updatedAt: new Date()
      };
      
      await eventRef.update(updatePayload);
      
      // Return the updated event
      const updatedDoc = await eventRef.get();
      const data = updatedDoc.data();
      return {
        id: updatedDoc.id,
        ...convertTimestamps(data)
      };
    } catch (error) {
      console.error('Error updating event:', error);
      throw new Error(`Failed to update event: ${error.message}`);
    }
  }

  /**
   * Delete an event
   * @param {string} eventId - Event ID
   * @returns {Promise<boolean>} - Success status
   */
  async deleteEvent(eventId) {
    try {
      // First get the event to check if it has a file to delete
      const eventDoc = await db.collection(EVENTS_COLLECTION).doc(eventId).get();
      
      if (eventDoc.exists) {
        const eventData = eventDoc.data();
        
        // Delete associated file from Firebase Storage if it exists
        if (eventData.eventFile && eventData.eventFile.uri) {
          await storageService.deleteFile(eventData.eventFile.uri);
        }
      }
      
      // Delete the event document
      await db.collection(EVENTS_COLLECTION).doc(eventId).delete();
      return true;
    } catch (error) {
      console.error('Error deleting event:', error);
      throw new Error('Failed to delete event');
    }
  }

  /**
   * Search events by name
   * @param {string} searchTerm - Search term
   * @returns {Promise<Array>} - Array of matching events
   */
  async searchEvents(searchTerm) {
    try {
      const snapshot = await db.collection(EVENTS_COLLECTION)
        .orderBy('eventName')
        .startAt(searchTerm)
        .endAt(searchTerm + '\uf8ff')
        .get();
      
      const events = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        events.push({
          id: doc.id,
          ...convertTimestamps(data)
        });
      });
      
      return events;
    } catch (error) {
      console.error('Error searching events:', error);
      throw new Error('Failed to search events');
    }
  }

  /**
   * Get events by type
   * @param {string} eventType - Event type (Image/Video)
   * @returns {Promise<Array>} - Array of events of specified type
   */
  async getEventsByType(eventType) {
    try {
      const snapshot = await db.collection(EVENTS_COLLECTION)
        .where('eventType', '==', eventType)
        .orderBy('createdAt', 'desc')
        .get();
      
      const events = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        events.push({
          id: doc.id,
          ...convertTimestamps(data)
        });
      });
      
      return events;
    } catch (error) {
      console.error('Error fetching events by type:', error);
      throw new Error('Failed to fetch events by type');
    }
  }

  /**
   * Get events by date range
   * @param {Date} startDate - Start date
   * @param {Date} endDate - End date
   * @returns {Promise<Array>} - Array of events in date range
   */
  async getEventsByDateRange(startDate, endDate) {
    try {
      const snapshot = await db.collection(EVENTS_COLLECTION)
        .where('eventDate', '>=', startDate)
        .where('eventDate', '<=', endDate)
        .orderBy('eventDate', 'desc')
        .get();
      
      const events = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        events.push({
          id: doc.id,
          ...convertTimestamps(data)
        });
      });
      
      return events;
    } catch (error) {
      console.error('Error fetching events by date range:', error);
      throw new Error('Failed to fetch events by date range');
    }
  }

  /**
   * Listen to real-time updates for events
   * @param {Function} callback - Callback function for updates
   * @returns {Function} - Unsubscribe function
   */
  subscribeToEvents(callback) {
    return db.collection(EVENTS_COLLECTION)
      .orderBy('createdAt', 'desc')
      .onSnapshot(
        (snapshot) => {
          const events = [];
          snapshot.forEach(doc => {
            const data = doc.data();
            events.push({
              id: doc.id,
              ...data,
              // Convert Firebase Timestamps to JavaScript Date objects
              eventDate: data.eventDate?.toDate ? data.eventDate.toDate() : data.eventDate,
              createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt,
              updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : data.updatedAt
            });
          });
          callback(events);
        },
        (error) => {
          console.error('Error in real-time subscription:', error);
          callback([]);
        }
      );
  }
}

// Export singleton instance
export default new FirestoreService();
