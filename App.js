/**
 * Event Management App
 * React Native with Redux
 */

import React from 'react';
import { StatusBar, StyleSheet, useColorScheme } from 'react-native';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from './src/store';
import AppNavigator from './src/navigation/AppNavigator';
import './src/config/firebase'; // Initialize Firebase

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <StatusBar 
          barStyle={isDarkMode ? 'light-content' : 'dark-content'} 
          backgroundColor="#007AFF"
        />
        <AppNavigator />
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;
