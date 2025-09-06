import { db } from '../config/firebase';

/**
 * Database cleanup service for safely removing old records
 * Use this with caution - it will permanently delete data
 */
class DatabaseCleanupService {
  /**
   * Delete all events from the events collection
   * @returns {Promise<Object>} - Result with success status and count
   */
  async deleteAllEvents() {
    try {
      console.log('DatabaseCleanup: Starting to delete all events...');
      
      // Get all documents in the events collection
      const snapshot = await db.collection('events').get();
      
      if (snapshot.empty) {
        console.log('DatabaseCleanup: No events found to delete');
        return {
          success: true,
          message: 'No events found to delete',
          deletedCount: 0
        };
      }

      console.log(`DatabaseCleanup: Found ${snapshot.size} events to delete`);

      // Delete each document
      const deletePromises = [];
      snapshot.forEach(doc => {
        console.log(`DatabaseCleanup: Deleting event: ${doc.id}`);
        deletePromises.push(doc.ref.delete());
      });

      // Wait for all deletions to complete
      await Promise.all(deletePromises);

      console.log(`DatabaseCleanup: Successfully deleted ${snapshot.size} events`);
      
      return {
        success: true,
        message: `Successfully deleted ${snapshot.size} events`,
        deletedCount: snapshot.size
      };
    } catch (error) {
      console.error('DatabaseCleanup: Error deleting events:', error);
      return {
        success: false,
        message: `Failed to delete events: ${error.message}`,
        deletedCount: 0
      };
    }
  }

  /**
   * Delete all documents from a specific collection
   * @param {string} collectionName - Name of the collection to clean
   * @returns {Promise<Object>} - Result with success status and count
   */
  async deleteAllFromCollection(collectionName) {
    try {
      console.log(`DatabaseCleanup: Starting to delete all documents from ${collectionName}...`);
      
      // Get all documents in the collection
      const snapshot = await db.collection(collectionName).get();
      
      if (snapshot.empty) {
        console.log(`DatabaseCleanup: No documents found in ${collectionName}`);
        return {
          success: true,
          message: `No documents found in ${collectionName}`,
          deletedCount: 0
        };
      }

      console.log(`DatabaseCleanup: Found ${snapshot.size} documents in ${collectionName}`);

      // Delete each document
      const deletePromises = [];
      snapshot.forEach(doc => {
        console.log(`DatabaseCleanup: Deleting document: ${doc.id}`);
        deletePromises.push(doc.ref.delete());
      });

      // Wait for all deletions to complete
      await Promise.all(deletePromises);

      console.log(`DatabaseCleanup: Successfully deleted ${snapshot.size} documents from ${collectionName}`);
      
      return {
        success: true,
        message: `Successfully deleted ${snapshot.size} documents from ${collectionName}`,
        deletedCount: snapshot.size
      };
    } catch (error) {
      console.error(`DatabaseCleanup: Error deleting documents from ${collectionName}:`, error);
      return {
        success: false,
        message: `Failed to delete documents from ${collectionName}: ${error.message}`,
        deletedCount: 0
      };
    }
  }

  /**
   * Get count of documents in a collection
   * @param {string} collectionName - Name of the collection
   * @returns {Promise<number>} - Number of documents
   */
  async getCollectionCount(collectionName) {
    try {
      const snapshot = await db.collection(collectionName).get();
      return snapshot.size;
    } catch (error) {
      console.error(`DatabaseCleanup: Error getting count for ${collectionName}:`, error);
      return 0;
    }
  }

  /**
   * List all collections in the database
   * @returns {Promise<Array>} - Array of collection names
   */
  async listCollections() {
    try {
      // Note: This is a simplified approach. In a real app, you might want to maintain
      // a list of known collections since Firestore doesn't have a direct way to list collections
      const knownCollections = ['events', 'test'];
      const collectionsWithData = [];
      
      for (const collectionName of knownCollections) {
        const count = await this.getCollectionCount(collectionName);
        if (count > 0) {
          collectionsWithData.push({
            name: collectionName,
            count: count
          });
        }
      }
      
      return collectionsWithData;
    } catch (error) {
      console.error('DatabaseCleanup: Error listing collections:', error);
      return [];
    }
  }
}

// Export singleton instance
export default new DatabaseCleanupService();
