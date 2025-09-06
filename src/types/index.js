// Event Types
export const EVENT_TYPES = {
  IMAGE: 'Image',
  VIDEO: 'Video'
};

// Event Status
export const EVENT_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive'
};

// Event Data Structure
export const createEvent = (data) => ({
  id: data.id || `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  eventName: data.eventName || '',
  eventDate: data.eventDate || new Date(),
  eventType: data.eventType || EVENT_TYPES.IMAGE,
  eventFile: data.eventFile || null,
  attendees: data.attendees || [],
  eventWebLink: data.eventWebLink || '',
  assignedImage: data.assignedImage || null,
  createdAt: data.createdAt || new Date(),
  updatedAt: data.updatedAt || new Date()
});

// Attendee Data Structure
export const createAttendee = (data) => ({
  id: data.id || `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  name: data.name || '',
  mobile: data.mobile || ''
});

// Search Filters
export const createSearchFilters = (data) => ({
  dateFilter: data.dateFilter || null,
  eventNameFilter: data.eventNameFilter || '',
  eventTypeFilter: data.eventTypeFilter || null
});

// Pagination
export const createPagination = (data) => ({
  currentPage: data.currentPage || 1,
  itemsPerPage: data.itemsPerPage || 10,
  totalItems: data.totalItems || 0,
  hasMore: data.hasMore || false
});
