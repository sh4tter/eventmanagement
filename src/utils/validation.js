// Validation utilities for the Event Management System

export const validateEventName = (eventName) => {
  if (!eventName || eventName.trim().length === 0) {
    return { isValid: false, message: 'Event name is required' };
  }
  if (eventName.trim().length < 3) {
    return { isValid: false, message: 'Event name must be at least 3 characters long' };
  }
  return { isValid: true, message: '' };
};

export const validateEventDate = (eventDate) => {
  if (!eventDate) {
    return { isValid: false, message: 'Event date is required' };
  }
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  if (new Date(eventDate) < today) {
    return { isValid: false, message: 'Event date cannot be in the past' };
  }
  
  return { isValid: true, message: '' };
};

export const validateEventType = (eventType) => {
  const validTypes = ['Image', 'Video'];
  if (!eventType || !validTypes.includes(eventType)) {
    return { isValid: false, message: 'Please select a valid event type' };
  }
  return { isValid: true, message: '' };
};

export const validateWebLink = (webLink) => {
  if (!webLink || webLink.trim().length === 0) {
    return { isValid: true, message: '' }; // Web link is optional
  }
  
  const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
  if (!urlPattern.test(webLink)) {
    return { isValid: false, message: 'Please enter a valid URL' };
  }
  
  return { isValid: true, message: '' };
};

export const validateAttendeeData = (attendees) => {
  if (!attendees || attendees.length === 0) {
    return { isValid: true, message: '' }; // Attendees are optional
  }
  
  for (let i = 0; i < attendees.length; i++) {
    const attendee = attendees[i];
    
    if (!attendee.name || attendee.name.trim().length === 0) {
      return { isValid: false, message: `Attendee ${i + 1}: Name is required` };
    }
    
    if (!attendee.mobile || attendee.mobile.trim().length === 0) {
      return { isValid: false, message: `Attendee ${i + 1}: Mobile number is required` };
    }
    
    const mobilePattern = /^[0-9]{10}$/;
    if (!mobilePattern.test(attendee.mobile.replace(/\D/g, ''))) {
      return { isValid: false, message: `Attendee ${i + 1}: Please enter a valid 10-digit mobile number` };
    }
  }
  
  return { isValid: true, message: '' };
};

export const validateEventForm = (formData) => {
  const errors = {};
  
  const eventNameValidation = validateEventName(formData.eventName);
  if (!eventNameValidation.isValid) {
    errors.eventName = eventNameValidation.message;
  }
  
  const eventDateValidation = validateEventDate(formData.eventDate);
  if (!eventDateValidation.isValid) {
    errors.eventDate = eventDateValidation.message;
  }
  
  const eventTypeValidation = validateEventType(formData.eventType);
  if (!eventTypeValidation.isValid) {
    errors.eventType = eventTypeValidation.message;
  }
  
  const webLinkValidation = validateWebLink(formData.eventWebLink);
  if (!webLinkValidation.isValid) {
    errors.eventWebLink = webLinkValidation.message;
  }
  
  const attendeeValidation = validateAttendeeData(formData.attendees);
  if (!attendeeValidation.isValid) {
    errors.attendees = attendeeValidation.message;
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};
