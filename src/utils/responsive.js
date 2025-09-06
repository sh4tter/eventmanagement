import { Dimensions, PixelRatio, Platform } from 'react-native';

// Get device dimensions
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Base dimensions (iPhone 12 Pro)
const BASE_WIDTH = 390;
const BASE_HEIGHT = 844;

// Responsive scaling functions
export const scaleWidth = (size) => {
  return (SCREEN_WIDTH / BASE_WIDTH) * size;
};

export const scaleHeight = (size) => {
  return (SCREEN_HEIGHT / BASE_HEIGHT) * size;
};

export const scaleFont = (size) => {
  const newSize = scaleWidth(size);
  if (Platform.OS === 'ios') {
    return Math.round(PixelRatio.roundToNearestPixel(newSize));
  } else {
    return Math.round(PixelRatio.roundToNearestPixel(newSize)) - 2;
  }
};

// Device type detection
export const isTablet = () => {
  const pixelDensity = PixelRatio.get();
  const adjustedWidth = SCREEN_WIDTH * pixelDensity;
  const adjustedHeight = SCREEN_HEIGHT * pixelDensity;
  
  if (pixelDensity < 2 && (adjustedWidth >= 1000 || adjustedHeight >= 1000)) {
    return true;
  } else if (pixelDensity === 2 && (adjustedWidth >= 1920 || adjustedHeight >= 1920)) {
    return true;
  } else {
    return false;
  }
};

export const isSmallDevice = () => {
  return SCREEN_WIDTH < 375;
};

export const isLargeDevice = () => {
  return SCREEN_WIDTH > 414;
};

// Responsive spacing
export const getResponsiveSpacing = (baseSpacing) => {
  if (isTablet()) {
    return baseSpacing * 1.5;
  } else if (isSmallDevice()) {
    return baseSpacing * 0.8;
  } else if (isLargeDevice()) {
    return baseSpacing * 1.2;
  }
  return baseSpacing;
};

// Responsive font sizes
export const getResponsiveFontSize = (baseFontSize) => {
  if (isTablet()) {
    return scaleFont(baseFontSize * 1.2);
  } else if (isSmallDevice()) {
    return scaleFont(baseFontSize * 0.9);
  } else if (isLargeDevice()) {
    return scaleFont(baseFontSize * 1.1);
  }
  return scaleFont(baseFontSize);
};

// Grid columns based on device
export const getGridColumns = () => {
  if (isTablet()) {
    return 3;
  } else if (isSmallDevice()) {
    return 1;
  } else {
    return 2;
  }
};

// Card width based on device
export const getCardWidth = () => {
  const columns = getGridColumns();
  const totalPadding = 32; // 16px on each side
  const cardSpacing = (columns - 1) * 16; // 16px between cards
  return (SCREEN_WIDTH - totalPadding - cardSpacing) / columns;
};

// Screen dimensions
export const screenDimensions = {
  width: SCREEN_WIDTH,
  height: SCREEN_HEIGHT,
  isTablet: isTablet(),
  isSmallDevice: isSmallDevice(),
  isLargeDevice: isLargeDevice(),
};
