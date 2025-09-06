import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { createEvent, EVENT_TYPES } from '../../types';
import firestoreService from '../../services/firestoreService';

// Available images for assignment
const AVAILABLE_IMAGES = [
  'image1.txt',
  'image2.txt', 
  'image3.txt',
  'image4.txt',
  'image5.txt'
];

// Helper function to get random image
const getRandomImage = () => {
  const randomIndex = Math.floor(Math.random() * AVAILABLE_IMAGES.length);
  return AVAILABLE_IMAGES[randomIndex];
};

// Helper function to generate unique ID
const generateId = () => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
};

// Async thunks for Firebase operations
export const fetchEvents = createAsyncThunk(
  'events/fetchEvents',
  async (_, { rejectWithValue }) => {
    try {
      console.log('fetchEvents: Starting to fetch events from Firebase...');
      const events = await firestoreService.getAllEvents();
      console.log('fetchEvents: Successfully fetched events:', events);
      console.log('fetchEvents: Number of events:', events?.length || 0);
      return events;
    } catch (error) {
      console.error('fetchEvents: Error fetching events:', error);
      return rejectWithValue(error.message);
    }
  }
);

export const addEventAsync = createAsyncThunk(
  'events/addEventAsync',
  async (eventData, { rejectWithValue }) => {
    try {
      // Only assign a random image if no eventFile is provided
      const eventDataWithImage = {
        ...eventData,
        assignedImage: eventData.eventFile ? null : getRandomImage()
      };
      
      const newEvent = await firestoreService.addEvent(eventDataWithImage);
      return newEvent;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateEventAsync = createAsyncThunk(
  'events/updateEventAsync',
  async ({ id, ...updateData }, { rejectWithValue }) => {
    try {
      const updatedEvent = await firestoreService.updateEvent(id, updateData);
      return updatedEvent;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteEventAsync = createAsyncThunk(
  'events/deleteEventAsync',
  async (eventId, { rejectWithValue }) => {
    try {
      await firestoreService.deleteEvent(eventId);
      return eventId;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const searchEventsAsync = createAsyncThunk(
  'events/searchEventsAsync',
  async (searchTerm, { rejectWithValue }) => {
    try {
      const events = await firestoreService.searchEvents(searchTerm);
      return events;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getEventsByTypeAsync = createAsyncThunk(
  'events/getEventsByTypeAsync',
  async (eventType, { rejectWithValue }) => {
    try {
      const events = await firestoreService.getEventsByType(eventType);
      return events;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getEventsByDateRangeAsync = createAsyncThunk(
  'events/getEventsByDateRangeAsync',
  async ({ startDate, endDate }, { rejectWithValue }) => {
    try {
      const events = await firestoreService.getEventsByDateRange(startDate, endDate);
      return events;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  eventsList: [],
  currentEvent: null,
  searchFilters: {
    dateFilter: null,
    eventNameFilter: '',
    eventTypeFilter: null
  },
  pagination: {
    currentPage: 1,
    itemsPerPage: 10,
    totalItems: 0,
    hasMore: false
  },
  loading: false,
  error: null
};

const eventsSlice = createSlice({
  name: 'events',
  initialState,
  reducers: {
    // Add new event
    addEvent: (state, action) => {
      const newEvent = createEvent({
        ...action.payload,
        id: generateId(),
        assignedImage: action.payload.eventFile ? null : getRandomImage(),
        createdAt: new Date(),
        updatedAt: new Date()
      });
      state.eventsList.unshift(newEvent);
      state.pagination.totalItems = state.eventsList.length;
      state.pagination.hasMore = state.eventsList.length > state.pagination.itemsPerPage;
    },

    // Update existing event
    updateEvent: (state, action) => {
      const { id, ...updateData } = action.payload;
      const eventIndex = state.eventsList.findIndex(event => event.id === id);
      if (eventIndex !== -1) {
        state.eventsList[eventIndex] = {
          ...state.eventsList[eventIndex],
          ...updateData,
          updatedAt: new Date()
        };
      }
    },

    // Delete event
    deleteEvent: (state, action) => {
      const eventId = action.payload;
      state.eventsList = state.eventsList.filter(event => event.id !== eventId);
      state.pagination.totalItems = state.eventsList.length;
      state.pagination.hasMore = state.eventsList.length > state.pagination.itemsPerPage;
    },

    // Set current event for viewing/editing
    setCurrentEvent: (state, action) => {
      state.currentEvent = action.payload;
    },

    // Clear current event
    clearCurrentEvent: (state) => {
      state.currentEvent = null;
    },

    // Update search filters
    updateSearchFilters: (state, action) => {
      state.searchFilters = { ...state.searchFilters, ...action.payload };
    },

    // Clear search filters
    clearSearchFilters: (state) => {
      state.searchFilters = {
        dateFilter: null,
        eventNameFilter: '',
        eventTypeFilter: null
      };
    },

    // Update pagination
    updatePagination: (state, action) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },

    // Set loading state
    setLoading: (state, action) => {
      state.loading = action.payload;
    },

    // Set error state
    setError: (state, action) => {
      state.error = action.payload;
    },

    // Clear error
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    // Fetch events
    builder
      .addCase(fetchEvents.pending, (state) => {
        console.log('Redux: fetchEvents.pending - Setting loading to true');
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEvents.fulfilled, (state, action) => {
        console.log('Redux: fetchEvents.fulfilled - Received payload:', action.payload);
        console.log('Redux: fetchEvents.fulfilled - Payload length:', action.payload?.length || 0);
        state.loading = false;
        state.eventsList = action.payload;
        state.pagination.totalItems = action.payload.length;
        state.pagination.hasMore = action.payload.length > state.pagination.itemsPerPage;
        console.log('Redux: fetchEvents.fulfilled - Updated state.eventsList:', state.eventsList);
      })
      .addCase(fetchEvents.rejected, (state, action) => {
        console.log('Redux: fetchEvents.rejected - Error:', action.payload);
        state.loading = false;
        state.error = action.payload;
      });

    // Add event
    builder
      .addCase(addEventAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addEventAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.eventsList.unshift(action.payload);
        state.pagination.totalItems = state.eventsList.length;
        state.pagination.hasMore = state.eventsList.length > state.pagination.itemsPerPage;
      })
      .addCase(addEventAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Update event
    builder
      .addCase(updateEventAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateEventAsync.fulfilled, (state, action) => {
        state.loading = false;
        const eventIndex = state.eventsList.findIndex(event => event.id === action.payload.id);
        if (eventIndex !== -1) {
          state.eventsList[eventIndex] = action.payload;
        }
        if (state.currentEvent && state.currentEvent.id === action.payload.id) {
          state.currentEvent = action.payload;
        }
      })
      .addCase(updateEventAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Delete event
    builder
      .addCase(deleteEventAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteEventAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.eventsList = state.eventsList.filter(event => event.id !== action.payload);
        state.pagination.totalItems = state.eventsList.length;
        state.pagination.hasMore = state.eventsList.length > state.pagination.itemsPerPage;
        if (state.currentEvent && state.currentEvent.id === action.payload) {
          state.currentEvent = null;
        }
      })
      .addCase(deleteEventAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Search events
    builder
      .addCase(searchEventsAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchEventsAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.eventsList = action.payload;
        state.pagination.totalItems = action.payload.length;
        state.pagination.hasMore = action.payload.length > state.pagination.itemsPerPage;
      })
      .addCase(searchEventsAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Get events by type
    builder
      .addCase(getEventsByTypeAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getEventsByTypeAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.eventsList = action.payload;
        state.pagination.totalItems = action.payload.length;
        state.pagination.hasMore = action.payload.length > state.pagination.itemsPerPage;
      })
      .addCase(getEventsByTypeAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Get events by date range
    builder
      .addCase(getEventsByDateRangeAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getEventsByDateRangeAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.eventsList = action.payload;
        state.pagination.totalItems = action.payload.length;
        state.pagination.hasMore = action.payload.length > state.pagination.itemsPerPage;
      })
      .addCase(getEventsByDateRangeAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const {
  addEvent,
  updateEvent,
  deleteEvent,
  setCurrentEvent,
  clearCurrentEvent,
  updateSearchFilters,
  clearSearchFilters,
  updatePagination,
  setLoading,
  setError,
  clearError
} = eventsSlice.actions;

export default eventsSlice.reducer;
