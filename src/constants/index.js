// Constants for the Event Management System

// Screen names for navigation
export const SCREEN_NAMES = {
  ADD_EVENT: 'AddEvent',
  ALL_EVENTS: 'AllEvents',
  EVENT_DETAILS: 'EventDetails'
};

// Event types
export const EVENT_TYPES = {
  IMAGE: 'Image',
  VIDEO: 'Video'
};

// Available images for random assignment
export const AVAILABLE_IMAGES = [
  'image1.txt',
  'image2.txt',
  'image3.txt',
  'image4.txt',
  'image5.txt'
];

// Pagination settings
export const PAGINATION = {
  DEFAULT_ITEMS_PER_PAGE: 10,
  MAX_ITEMS_PER_PAGE: 50
};

// Form validation messages
export const VALIDATION_MESSAGES = {
  REQUIRED: 'This field is required',
  INVALID_EMAIL: 'Please enter a valid email address',
  INVALID_URL: 'Please enter a valid URL',
  INVALID_MOBILE: 'Please enter a valid 10-digit mobile number',
  MIN_LENGTH: (min) => `Must be at least ${min} characters long`,
  MAX_LENGTH: (max) => `Must be no more than ${max} characters long`
};

// Colors for the app theme
export const COLORS = {
  PRIMARY: '#007AFF',
  SECONDARY: '#5856D6',
  SUCCESS: '#34C759',
  WARNING: '#FF9500',
  ERROR: '#FF3B30',
  BACKGROUND: '#F2F2F7',
  SURFACE: '#FFFFFF',
  TEXT_PRIMARY: '#000000',
  TEXT_SECONDARY: '#8E8E93',
  BORDER: '#C6C6C8',
  SHADOW: '#000000'
};

// Spacing and sizing
export const SPACING = {
  XS: 4,
  SM: 8,
  MD: 16,
  LG: 24,
  XL: 32,
  XXL: 48
};

export const FONT_SIZES = {
  XS: 12,
  SM: 14,
  MD: 16,
  LG: 18,
  XL: 20,
  XXL: 24,
  XXXL: 32
};

// Border radius
export const BORDER_RADIUS = {
  SM: 4,
  MD: 8,
  LG: 12,
  XL: 16,
  ROUND: 50
};

// Animation durations
export const ANIMATION_DURATION = {
  FAST: 200,
  NORMAL: 300,
  SLOW: 500
};

// File upload settings
export const FILE_UPLOAD = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif'],
  ALLOWED_VIDEO_TYPES: ['video/mp4', 'video/avi', 'video/mov'],
  ALLOWED_EXCEL_TYPES: ['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']
};

// API endpoints (for future backend integration)
export const API_ENDPOINTS = {
  EVENTS: '/api/events',
  UPLOAD: '/api/upload',
  ATTENDEES: '/api/attendees'
};

// Error messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  SERVER_ERROR: 'Server error. Please try again later.',
  FILE_UPLOAD_ERROR: 'Failed to upload file. Please try again.',
  INVALID_FILE_TYPE: 'Invalid file type. Please select a valid file.',
  FILE_TOO_LARGE: 'File is too large. Please select a smaller file.',
  GENERIC_ERROR: 'Something went wrong. Please try again.'
};

// Success messages
export const SUCCESS_MESSAGES = {
  EVENT_CREATED: 'Event created successfully!',
  EVENT_UPDATED: 'Event updated successfully!',
  EVENT_DELETED: 'Event deleted successfully!',
  FILE_UPLOADED: 'File uploaded successfully!',
  ATTENDEES_IMPORTED: 'Attendees imported successfully!'
};
