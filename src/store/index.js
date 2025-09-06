import { configureStore } from '@reduxjs/toolkit';
import eventsReducer from './slices/eventsSlice';

export const store = configureStore({
  reducer: {
    events: eventsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          'events/addEvent', 
          'events/updateEvent', 
          'events/setCurrentEvent',
          'events/fetchEvents/fulfilled',
          'events/addEventAsync/fulfilled',
          'events/updateEventAsync/fulfilled',
          'events/deleteEventAsync/fulfilled',
          'events/searchEventsAsync/fulfilled',
          'events/getEventsByTypeAsync/fulfilled',
          'events/getEventsByDateRangeAsync/fulfilled'
        ],
        ignoredPaths: [
          'events.eventsList',
          'events.currentEvent.eventDate',
          'events.currentEvent.createdAt',
          'events.currentEvent.updatedAt',
          'events.searchFilters.dateFilter'
        ],
        ignoredActionsPaths: [
          'payload.eventDate',
          'payload.createdAt', 
          'payload.updatedAt',
          'payload.dateFilter',
          'payload.0.eventDate',
          'payload.0.createdAt',
          'payload.0.updatedAt'
        ],
      },
    }),
});

export default store;
