import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import * as Constants from '../constants';
const { SCREEN_NAMES } = Constants;
import AddEventScreen from '../screens/AddEventScreen';
import AllEventsScreen from '../screens/AllEventsScreen';
import EventDetailsScreen from '../screens/EventDetailsScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={SCREEN_NAMES.ALL_EVENTS}
        screenOptions={{
          headerStyle: {
            backgroundColor: '#007AFF',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        <Stack.Screen
          name={SCREEN_NAMES.ALL_EVENTS}
          component={AllEventsScreen}
          options={{
            title: 'Event Management',
            headerShown: false, // We have custom header in AllEventsScreen
          }}
        />
        <Stack.Screen
          name={SCREEN_NAMES.ADD_EVENT}
          component={AddEventScreen}
          options={{
            title: 'Add Event',
            headerShown: false, // We have custom header in AddEventScreen
          }}
        />
        <Stack.Screen
          name={SCREEN_NAMES.EVENT_DETAILS}
          component={EventDetailsScreen}
          options={{
            title: 'Event Details',
            headerShown: false, // We have custom header in EventDetailsScreen
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
