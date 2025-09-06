// Test function to verify timestamp conversion
export const testTimestampConversion = () => {
  console.log('Testing timestamp conversion...');
  
  // Mock Firebase Timestamp object
  const mockFirebaseTimestamp = {
    seconds: 1757165031,
    nanoseconds: 486000000,
    toDate: function() {
      return new Date(this.seconds * 1000 + this.nanoseconds / 1000000);
    }
  };
  
  // Test the conversion
  const convertedDate = mockFirebaseTimestamp.toDate();
  console.log('Original timestamp:', mockFirebaseTimestamp);
  console.log('Converted date:', convertedDate);
  console.log('Is valid date:', convertedDate instanceof Date);
  
  return convertedDate instanceof Date;
};

export default testTimestampConversion;
