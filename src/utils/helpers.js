// Helper utilities for the Event Management System

import { createEvent, createAttendee, createSearchFilters, createPagination } from '../types';

// Date formatting utilities
export const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const formatDateTime = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Search and filter utilities
export const filterEvents = (events, filters) => {
  let filteredEvents = [...events];
  
  // Filter by event name
  if (filters.eventNameFilter && filters.eventNameFilter.trim()) {
    const searchTerm = filters.eventNameFilter.toLowerCase().trim();
    filteredEvents = filteredEvents.filter(event =>
      event.eventName.toLowerCase().includes(searchTerm)
    );
  }
  
  // Filter by date
  if (filters.dateFilter) {
    const filterDate = new Date(filters.dateFilter);
    filteredEvents = filteredEvents.filter(event => {
      const eventDate = new Date(event.eventDate);
      return eventDate.toDateString() === filterDate.toDateString();
    });
  }
  
  // Filter by event type
  if (filters.eventTypeFilter) {
    filteredEvents = filteredEvents.filter(event =>
      event.eventType === filters.eventTypeFilter
    );
  }
  
  return filteredEvents;
};

// Pagination utilities
export const paginateEvents = (events, currentPage, itemsPerPage) => {
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  return events.slice(startIndex, endIndex);
};

// File handling utilities
export const parseExcelData = (excelData) => {
  // This is a mock implementation for Excel parsing
  // In a real app, you would use a library like xlsx
  try {
    const lines = excelData.split('\n');
    const attendees = [];
    
    for (let i = 1; i < lines.length; i++) { // Skip header row
      const line = lines[i].trim();
      if (line) {
        const [name, mobile] = line.split(',');
        if (name && mobile) {
          attendees.push(createAttendee({
            name: name.trim(),
            mobile: mobile.trim()
          }));
        }
      }
    }
    
    return attendees;
  } catch (error) {
    console.error('Error parsing Excel data:', error);
    return [];
  }
};

// Mock Excel data for testing
export const getMockExcelData = () => {
  return `Name,Mobile
John Doe,1234567890
Jane Smith,0987654321
Bob Johnson,1122334455
Alice Brown,5566778899
Charlie Wilson,9988776655`;
};

// Image utilities
export const getImageSource = (imageName) => {
  // In a real app, you would return the actual image source
  return { uri: `./images/${imageName}` };
};

// Form utilities
export const createEmptyEventForm = () => {
  return {
    eventName: '',
    eventDate: new Date(),
    eventType: 'Image',
    eventFile: null,
    attendees: [],
    eventWebLink: ''
  };
};

export const createEventFromForm = (formData) => {
  return createEvent({
    eventName: formData.eventName,
    eventDate: formData.eventDate,
    eventType: formData.eventType,
    eventFile: formData.eventFile,
    attendees: formData.attendees,
    eventWebLink: formData.eventWebLink
  });
};

// Validation helpers
export const isFormValid = (formData) => {
  return formData.eventName.trim().length > 0 &&
         formData.eventDate &&
         formData.eventType;
};

// Storage utilities (for local storage simulation)
export const saveToStorage = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving to storage:', error);
  }
};

export const loadFromStorage = (key) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error loading from storage:', error);
    return null;
  }
};
