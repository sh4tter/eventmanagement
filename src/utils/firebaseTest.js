import firestoreService from '../services/firestoreService';

/**
 * Test Firebase connectivity and basic operations
 */
export const testFirebaseConnection = async () => {
  try {
    console.log('Testing Firebase connection...');
    
    // Test adding a sample event
    const testEvent = {
      eventName: 'Test Event',
      eventDate: new Date(),
      eventType: 'Image',
      attendees: [
        { name: 'Test User', email: 'test@example.com', mobile: '1234567890' }
      ],
      eventWebLink: 'https://example.com'
    };
    
    console.log('Adding test event...');
    const addedEvent = await firestoreService.addEvent(testEvent);
    console.log('✅ Test event added successfully:', addedEvent.id);
    
    // Test fetching events
    console.log('Fetching all events...');
    const events = await firestoreService.getAllEvents();
    console.log('✅ Events fetched successfully:', events.length, 'events found');
    
    // Test updating the event
    console.log('Updating test event...');
    const updatedEvent = await firestoreService.updateEvent(addedEvent.id, {
      eventName: 'Updated Test Event'
    });
    console.log('✅ Test event updated successfully');
    
    // Test deleting the event
    console.log('Deleting test event...');
    await firestoreService.deleteEvent(addedEvent.id);
    console.log('✅ Test event deleted successfully');
    
    console.log('🎉 All Firebase tests passed!');
    return true;
  } catch (error) {
    console.error('❌ Firebase test failed:', error);
    return false;
  }
};

export default testFirebaseConnection;
