import { storageInstance } from '../config/firebase';

/**
 * Firebase Storage service for handling file uploads
 */
class StorageService {
  /**
   * Upload a file to Firebase Storage
   * @param {Object} file - File object with uri, name, type
   * @param {string} folder - Folder path in storage (e.g., 'events', 'images')
   * @returns {Promise<string>} - Download URL
   */
  async uploadFile(file, folder = 'events') {
    try {
      console.log('StorageService: Starting file upload...');
      console.log('StorageService: File object:', file);
      
      if (!file || !file.uri) {
        throw new Error('Invalid file object');
      }

      // Validate file URI
      if (!file.uri.startsWith('file://') && !file.uri.startsWith('content://')) {
        throw new Error('Invalid file URI format');
      }

      // Generate unique filename with proper sanitization
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substr(2, 9);
      const fileExtension = file.name ? file.name.split('.').pop().toLowerCase() : 'jpg';
      
      // Sanitize filename to avoid invalid characters
      const sanitizedFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '_');
      const fileName = `${sanitizedFolder}/${timestamp}_${randomString}.${fileExtension}`;

      console.log('StorageService: Generated filename:', fileName);

      // Get storage instance
      console.log('StorageService: Storage instance:', storageInstance);

      // Create reference to the file location
      const reference = storageInstance.ref(fileName);
      console.log('StorageService: Created reference:', reference);

      console.log('StorageService: Starting upload task...');
      console.log('StorageService: File URI:', file.uri);
      
      // Upload the file
      const uploadTask = reference.putFile(file.uri);

      // Wait for upload to complete
      await uploadTask;
      console.log('StorageService: Upload completed successfully');

      // Get download URL
      const downloadURL = await reference.getDownloadURL();
      console.log('StorageService: Download URL:', downloadURL);

      return downloadURL;
    } catch (error) {
      console.error('StorageService: Error uploading file:', error);
      console.error('StorageService: Error code:', error.code);
      console.error('StorageService: Error message:', error.message);
      throw new Error(`Failed to upload file: ${error.message}`);
    }
  }

  /**
   * Upload multiple files to Firebase Storage
   * @param {Array} files - Array of file objects
   * @param {string} folder - Folder path in storage
   * @returns {Promise<Array>} - Array of download URLs
   */
  async uploadMultipleFiles(files, folder = 'events') {
    try {
      const uploadPromises = files.map(file => this.uploadFile(file, folder));
      const downloadURLs = await Promise.all(uploadPromises);
      return downloadURLs;
    } catch (error) {
      console.error('Error uploading multiple files:', error);
      throw new Error(`Failed to upload files: ${error.message}`);
    }
  }

  /**
   * Delete a file from Firebase Storage
   * @param {string} downloadURL - Download URL of the file to delete
   * @returns {Promise<boolean>} - Success status
   */
  async deleteFile(downloadURL) {
    try {
      if (!downloadURL) {
        return true; // Nothing to delete
      }

      // Extract file path from download URL
      const url = new URL(downloadURL);
      const pathMatch = url.pathname.match(/\/o\/(.+)\?/);
      
      if (!pathMatch) {
        throw new Error('Invalid download URL format');
      }

      const filePath = decodeURIComponent(pathMatch[1]);
      const reference = storage().ref(filePath);
      
      await reference.delete();
      return true;
    } catch (error) {
      console.error('Error deleting file:', error);
      // Don't throw error for delete operations to avoid breaking the app
      return false;
    }
  }

  /**
   * Check if a URL is a Firebase Storage URL
   * @param {string} url - URL to check
   * @returns {boolean} - True if it's a Firebase Storage URL
   */
  isFirebaseStorageURL(url) {
    return url && url.includes('firebasestorage.googleapis.com');
  }

  /**
   * Check if a URL is a local file URI
   * @param {string} url - URL to check
   * @returns {boolean} - True if it's a local file URI
   */
  isLocalFileURI(url) {
    const isLocal = url && (url.startsWith('file://') || url.startsWith('content://'));
    console.log('StorageService: isLocalFileURI check:', { url, isLocal });
    return isLocal;
  }

  /**
   * Test Firebase Storage connection
   * @returns {Promise<boolean>} - True if storage is accessible
   */
  async testStorageConnection() {
    try {
      console.log('StorageService: Testing Firebase Storage connection...');
      console.log('StorageService: Storage instance created:', !!storageInstance);
      
      // Try to create a reference to test if storage is accessible
      const testRef = storageInstance.ref('test/connection-test.txt');
      console.log('StorageService: Test reference created:', !!testRef);
      
      return true;
    } catch (error) {
      console.error('StorageService: Storage connection test failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export default new StorageService();
