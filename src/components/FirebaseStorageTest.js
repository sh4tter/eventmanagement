import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { storageInstance } from '../config/firebase';
import { COLORS, SPACING, FONT_SIZES } from '../constants';

const FirebaseStorageTest = () => {
  const [testResult, setTestResult] = useState('');
  const [isTesting, setIsTesting] = useState(false);

  const testStorageConnection = async () => {
    setIsTesting(true);
    setTestResult('Testing Firebase Storage connection...');
    
    try {
      // Test 1: Check if storage instance exists
      if (!storageInstance) {
        setTestResult('❌ Storage instance is null or undefined');
        return;
      }
      setTestResult(prev => prev + '\n✅ Storage instance created');

      // Test 2: Try to create a reference
      const testRef = storageInstance.ref('test/connection-test.txt');
      if (!testRef) {
        setTestResult(prev => prev + '\n❌ Failed to create storage reference');
        return;
      }
      setTestResult(prev => prev + '\n✅ Storage reference created');

      // Test 3: Try to get storage bucket info
      try {
        const bucket = storageInstance.app.options.storageBucket;
        setTestResult(prev => prev + `\n✅ Storage bucket: ${bucket}`);
      } catch (error) {
        setTestResult(prev => prev + `\n⚠️ Could not get bucket info: ${error.message}`);
      }

      // Test 4: Try to upload a simple text file
      try {
        const testData = 'This is a test file for Firebase Storage';
        const testRef2 = storageInstance.ref('test/test-upload.txt');
        
        setTestResult(prev => prev + '\n🔄 Attempting test upload...');
        
        // Create a blob from the text
        const blob = new Blob([testData], { type: 'text/plain' });
        
        // Upload the blob
        const uploadTask = testRef2.put(blob);
        await uploadTask;
        
        setTestResult(prev => prev + '\n✅ Test upload successful!');
        
        // Clean up - delete the test file
        await testRef2.delete();
        setTestResult(prev => prev + '\n✅ Test file cleaned up');
        
      } catch (uploadError) {
        setTestResult(prev => prev + `\n❌ Test upload failed: ${uploadError.message}`);
        setTestResult(prev => prev + `\n❌ Error code: ${uploadError.code}`);
      }

      setTestResult(prev => prev + '\n🎉 Firebase Storage test completed!');
      
    } catch (error) {
      setTestResult(prev => prev + `\n❌ Storage test failed: ${error.message}`);
    } finally {
      setIsTesting(false);
    }
  };

  const showStorageSetupInstructions = () => {
    Alert.alert(
      'Firebase Storage Setup',
      'If the test fails, you need to enable Firebase Storage:\n\n' +
      '1. Go to Firebase Console\n' +
      '2. Select your project\n' +
      '3. Go to Storage in the left menu\n' +
      '4. Click "Get started"\n' +
      '5. Choose "Start in test mode" for now\n' +
      '6. Select a location for your storage bucket\n' +
      '7. Click "Done"\n\n' +
      'After enabling Storage, rebuild your app.',
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Firebase Storage Test</Text>
      
      <TouchableOpacity 
        style={[styles.button, isTesting && styles.disabledButton]}
        onPress={testStorageConnection}
        disabled={isTesting}
      >
        <Text style={styles.buttonText}>
          {isTesting ? 'Testing...' : 'Test Storage Connection'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={[styles.button, styles.helpButton]}
        onPress={showStorageSetupInstructions}
      >
        <Text style={styles.buttonText}>Setup Instructions</Text>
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
    marginBottom: SPACING.SM,
    backgroundColor: COLORS.PRIMARY,
  },
  helpButton: {
    backgroundColor: '#FF9800',
  },
  disabledButton: {
    backgroundColor: COLORS.TEXT_SECONDARY,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: FONT_SIZES.MD,
    fontWeight: 'bold',
  },
  resultContainer: {
    backgroundColor: COLORS.BACKGROUND,
    padding: SPACING.MD,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.PRIMARY,
    marginTop: SPACING.MD,
  },
  resultText: {
    fontSize: FONT_SIZES.SM,
    color: COLORS.TEXT_PRIMARY,
    fontFamily: 'monospace',
  },
});

export default FirebaseStorageTest;
