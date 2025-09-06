// Demo data for testing the Event Management App

import { createEvent, createAttendee } from '../types';
import { addEvent } from '../store/slices/eventsSlice';

export const generateDemoEvents = () => {
  const demoAttendees1 = [
    createAttendee({ name: 'John Doe', mobile: '1234567890' }),
    createAttendee({ name: 'Jane Smith', mobile: '0987654321' }),
    createAttendee({ name: 'Bob Johnson', mobile: '1122334455' }),
  ];

  const demoAttendees2 = [
    createAttendee({ name: 'Alice Brown', mobile: '5566778899' }),
    createAttendee({ name: 'Charlie Wilson', mobile: '9988776655' }),
    createAttendee({ name: 'Diana Prince', mobile: '4433221100' }),
    createAttendee({ name: 'Eve Adams', mobile: '6677889900' }),
  ];

  const demoAttendees3 = [
    createAttendee({ name: 'Frank Miller', mobile: '3344556677' }),
    createAttendee({ name: 'Grace Lee', mobile: '8899001122' }),
  ];

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);
  
  const nextMonth = new Date(today);
  nextMonth.setDate(nextMonth.getDate() + 30);

  return [
    createEvent({
      eventName: 'Tech Conference 2024',
      eventDate: nextWeek,
      eventType: 'Image',
      attendees: demoAttendees1,
      eventWebLink: 'https://techconference2024.com',
      assignedImage: 'image1.txt'
    }),
    createEvent({
      eventName: 'Product Launch Event',
      eventDate: nextMonth,
      eventType: 'Video',
      attendees: demoAttendees2,
      eventWebLink: 'https://productlaunch.com',
      assignedImage: 'image2.txt'
    }),
    createEvent({
      eventName: 'Team Building Workshop',
      eventDate: tomorrow,
      eventType: 'Image',
      attendees: demoAttendees3,
      eventWebLink: 'https://teambuilding.com',
      assignedImage: 'image3.txt'
    }),
    createEvent({
      eventName: 'Annual Company Meeting',
      eventDate: nextWeek,
      eventType: 'Video',
      attendees: [...demoAttendees1, ...demoAttendees2],
      eventWebLink: 'https://companymeeting.com',
      assignedImage: 'image4.txt'
    }),
    createEvent({
      eventName: 'Client Presentation',
      eventDate: nextMonth,
      eventType: 'Image',
      attendees: demoAttendees2,
      eventWebLink: 'https://clientpresentation.com',
      assignedImage: 'image5.txt'
    })
  ];
};

export const seedDemoData = (dispatch) => {
  const demoEvents = generateDemoEvents();
  demoEvents.forEach(event => {
    dispatch(addEvent(event));
  });
};
