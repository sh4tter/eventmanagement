import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import firestoreService from '../services/firestoreService';
import { COLORS, SPACING, FONT_SIZES } from '../constants';

const FirebaseTest = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [testResult, setTestResult] = useState('');

  const testFirebaseConnection = async () => {
    try {
      setTestResult('Testing Firebase connection...');
      
      // Test adding a sample event
      const testEvent = {
        eventName: 'Firebase Test Event',
        eventDate: new Date(),
        eventType: 'Image',
        attendees: [
          { name: 'Test User', email: 'test@example.com', mobile: '1234567890' }
        ],
        eventWebLink: 'https://example.com'
      };
      
      const addedEvent = await firestoreService.addEvent(testEvent);
      setTestResult(`✅ Test event added: ${addedEvent.id}`);
      
      // Test fetching events
      const events = await firestoreService.getAllEvents();
      setTestResult(prev => prev + `\n✅ Events fetched: ${events.length} events found`);
      
      // Test updating the event (with better error handling)
      setTestResult(prev => prev + `\n🔄 Updating event with ID: ${addedEvent.id}`);
      try {
        await firestoreService.updateEvent(addedEvent.id, {
          eventName: 'Updated Firebase Test Event'
        });
        setTestResult(prev => prev + '\n✅ Event updated successfully');
      } catch (updateError) {
        setTestResult(prev => prev + `\n⚠️ Update failed: ${updateError.message}`);
        setTestResult(prev => prev + '\n✅ But basic Firebase connection works!');
      }
      
      // Test deleting the event
      await firestoreService.deleteEvent(addedEvent.id);
      setTestResult(prev => prev + '\n✅ Event deleted successfully');
      setTestResult(prev => prev + '\n🎉 Firebase connection test completed!');
      
      setIsConnected(true);
    } catch (error) {
      setTestResult(`❌ Firebase test failed: ${error.message}`);
      setIsConnected(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Firebase Connection Test</Text>
      
      <TouchableOpacity 
        style={[styles.button, isConnected ? styles.successButton : styles.testButton]}
        onPress={testFirebaseConnection}
      >
        <Text style={styles.buttonText}>
          {isConnected ? '✅ Firebase Connected' : 'Test Firebase Connection'}
        </Text>
      </TouchableOpacity>
      
      {testResult ? (
        <View style={styles.resultContainer}>
          <Text style={styles.resultText}>{testResult}</Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: SPACING.MD,
    backgroundColor: COLORS.SURFACE,
    borderRadius: 8,
    margin: SPACING.MD,
  },
  title: {
    fontSize: FONT_SIZES.LG,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.MD,
    textAlign: 'center',
  },
  button: {
    padding: SPACING.MD,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: SPACING.MD,
  },
  testButton: {
    backgroundColor: COLORS.PRIMARY,
  },
  successButton: {
    backgroundColor: COLORS.SUCCESS,
  },
  buttonText: {
    color: COLORS.SURFACE,
    fontSize: FONT_SIZES.MD,
    fontWeight: 'bold',
  },
  resultContainer: {
    backgroundColor: COLORS.BACKGROUND,
    padding: SPACING.MD,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.PRIMARY,
  },
  resultText: {
    fontSize: FONT_SIZES.SM,
    color: COLORS.TEXT_PRIMARY,
    fontFamily: 'monospace',
  },
});

export default FirebaseTest;
