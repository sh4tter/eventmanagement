# Event Management App

A React Native mobile application for managing events with Redux state management.

## Features

- ✅ Add, modify, and delete events
- ✅ Event form with validation
- ✅ Date picker for event dates
- ✅ Event type selection (Image/Video)
- ✅ File upload functionality (UI mockup)
- ✅ Excel attendees import (UI mockup)
- ✅ Web link validation
- ✅ Search and filter events
- ✅ Grid display with pagination
- ✅ Responsive design for multiple device sizes
- ✅ Redux state management
- ✅ Navigation between screens

## Screens

### 1. Add Event Screen
- Event name input (required)
- Event date picker (required)
- Event type dropdown (Image/Video)
- File upload button
- Excel attendees import
- Web link input with URL validation
- Submit and View All Events buttons

### 2. All Events Screen
- List of all events in grid format
- Search bar with filters
- Pagination (10 events per page)
- Edit and delete actions for each event
- Responsive design

### 3. Event Details Screen
- Complete event information display
- Attendees list
- Edit and navigation options

## Project Structure

```
src/
├── components/
│   └── common/           # Reusable UI components
│       ├── Button.js
│       ├── Card.js
│       ├── Input.js
│       └── SearchBar.js
├── screens/              # Main app screens
│   ├── AddEventScreen.js
│   ├── AllEventsScreen.js
│   └── EventDetailsScreen.js
├── navigation/           # Navigation setup
│   └── AppNavigator.js
├── store/               # Redux store
│   ├── index.js
│   └── slices/
│       └── eventsSlice.js
├── utils/               # Utility functions
│   ├── helpers.js
│   ├── validation.js
│   └── responsive.js
├── constants/           # App constants
│   └── index.js
└── types/              # Type definitions
    └── index.js
```

## Installation

1. **Prerequisites**
   - Node.js (v14 or higher)
   - React Native CLI
   - Android Studio (for Android development)
   - Xcode (for iOS development, macOS only)

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **iOS Setup** (macOS only)
   ```bash
   cd ios && pod install && cd ..
   ```

4. **Run the App**

   **Android:**
   ```bash
   npx react-native run-android
   ```

   **iOS:**
   ```bash
   npx react-native run-ios
   ```

## Dependencies

- **@reduxjs/toolkit** - Redux state management
- **react-redux** - React Redux bindings
- **@react-navigation/native** - Navigation library
- **@react-navigation/stack** - Stack navigator
- **react-native-screens** - Native screen optimization
- **react-native-safe-area-context** - Safe area handling
- **react-native-gesture-handler** - Gesture handling
- **@react-native-community/datetimepicker** - Date picker component

## Key Features Implementation

### Redux Store
- Centralized state management for events
- Actions for CRUD operations
- Search and filter state
- Pagination state

### Form Validation
- Event name validation (required, min length)
- Date validation (required, not in past)
- URL validation for web links
- Mobile number validation for attendees

### Responsive Design
- Adaptive layouts for different screen sizes
- Responsive font sizes and spacing
- Grid columns adjustment based on device type
- Tablet and phone optimized layouts

### File Upload Mockup
- UI components for file selection
- Excel parsing simulation
- Image assignment from random pool

## Building APK

### Android APK Generation

1. **Generate Release APK:**
   ```bash
   cd android
   ./gradlew assembleRelease
   ```

2. **APK Location:**
   ```
   android/app/build/outputs/apk/release/app-release.apk
   ```

3. **Generate Signed APK (for distribution):**
   ```bash
   cd android
   ./gradlew assembleRelease
   ```
   Then sign the APK using Android Studio or keytool.

### iOS Build

1. **Open in Xcode:**
   ```bash
   open ios/EventManagementApp.xcworkspace
   ```

2. **Archive and Export:**
   - Select "Any iOS Device" as target
   - Product → Archive
   - Follow the export wizard

## Customization

### Adding New Event Types
1. Update `EVENT_TYPES` in `src/constants/index.js`
2. Update validation in `src/utils/validation.js`
3. Update UI components as needed

### Modifying Styling
- Colors: `src/constants/index.js`
- Responsive utilities: `src/utils/responsive.js`
- Component styles: Individual component files

### Adding New Features
- Create new actions in `src/store/slices/eventsSlice.js`
- Add new screens in `src/screens/`
- Update navigation in `src/navigation/AppNavigator.js`

## Testing

The app includes basic validation and error handling. For production use, consider adding:

- Unit tests for utility functions
- Integration tests for Redux actions
- E2E tests for user flows
- Error boundary components

## Firebase Integration ✅

The app now includes full Firebase integration:

- ✅ **Cloud Data Storage**: All events are stored in Firebase Firestore
- ✅ **Real-time Sync**: Data syncs across devices in real-time
- ✅ **CRUD Operations**: Create, Read, Update, Delete events from Firebase
- ✅ **Offline Support**: Works offline with automatic sync when online
- ✅ **Scalable Backend**: Firebase handles all backend infrastructure

### Firebase Features
- **Firestore Database**: NoSQL document database for events
- **Real-time Updates**: Changes sync instantly across devices
- **Security Rules**: Configurable access control
- **Automatic Scaling**: Handles any number of events and users

See [FIREBASE_INTEGRATION.md](./FIREBASE_INTEGRATION.md) for detailed setup and usage instructions.

## Future Enhancements

- ✅ ~~Backend integration for data persistence~~ (Completed with Firebase)
- Real file upload functionality with Firebase Storage
- Push notifications with Firebase Cloud Messaging
- ✅ ~~Offline support~~ (Available with Firebase)
- Advanced filtering options
- Event categories
- User authentication with Firebase Auth
- Event sharing features

## License

This project is created for educational purposes.
