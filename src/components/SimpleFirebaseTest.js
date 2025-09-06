import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { db } from '../config/firebase';
import { COLORS, SPACING, FONT_SIZES } from '../constants';

const SimpleFirebaseTest = () => {
  const [testResult, setTestResult] = useState('');
  const [isTesting, setIsTesting] = useState(false);

  const testBasicConnection = async () => {
    setIsTesting(true);
    setTestResult('Testing basic Firebase connection...');
    
    try {
      // Test basic Firestore connection
      const testDoc = await db.collection('test').doc('connection').get();
      setTestResult('✅ Firebase connection successful!');
      
      // Test writing a simple document
      await db.collection('test').doc('connection').set({
        timestamp: new Date(),
        message: 'Connection test successful'
      });
      setTestResult(prev => prev + '\n✅ Write operation successful!');
      
      // Test reading the document back
      const readDoc = await db.collection('test').doc('connection').get();
      if (readDoc.exists) {
        setTestResult(prev => prev + '\n✅ Read operation successful!');
      }
      
      setTestResult(prev => prev + '\n🎉 Firebase is working correctly!');
      
    } catch (error) {
      setTestResult(`❌ Firebase connection failed: ${error.message}`);
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Simple Firebase Test</Text>
      
      <TouchableOpacity 
        style={[styles.button, isTesting && styles.disabledButton]}
        onPress={testBasicConnection}
        disabled={isTesting}
      >
        <Text style={styles.buttonText}>
          {isTesting ? 'Testing...' : 'Test Basic Connection'}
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
    backgroundColor: COLORS.PRIMARY,
  },
  disabledButton: {
    backgroundColor: COLORS.TEXT_SECONDARY,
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

export default SimpleFirebaseTest;
