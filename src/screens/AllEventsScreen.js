import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Modal,
  Image,
  SafeAreaView,
  StatusBar
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { 
  fetchEvents,
  deleteEventAsync,
  setCurrentEvent, 
  updateSearchFilters,
  clearSearchFilters,
  updatePagination
} from '../store/slices/eventsSlice';
import { filterEvents, paginateEvents, formatDate } from '../utils/helpers';
import * as Constants from '../constants';
const { SCREEN_NAMES, COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } = Constants;
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import SimpleFirebaseTest from '../components/SimpleFirebaseTest';
import FirebaseStorageTest from '../components/FirebaseStorageTest';

const AllEventsScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { eventsList, searchFilters, pagination, loading, error } = useSelector(state => state.events);
  const insets = useSafeAreaInsets();
  
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [displayedEvents, setDisplayedEvents] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [tempFilters, setTempFilters] = useState(searchFilters);

  // Fetch events from Firebase on component mount
  useEffect(() => {
    console.log('AllEventsScreen: Dispatching fetchEvents...');
    dispatch(fetchEvents());
  }, [dispatch]);

  useEffect(() => {
    console.log('AllEventsScreen: eventsList changed:', eventsList);
    console.log('AllEventsScreen: eventsList length:', eventsList?.length || 0);
    console.log('AllEventsScreen: loading state:', loading);
    console.log('AllEventsScreen: error state:', error);
    
    const filtered = filterEvents(eventsList, searchFilters);
    setFilteredEvents(filtered);
    
    // Update pagination
    dispatch(updatePagination({
      totalItems: filtered.length,
      hasMore: filtered.length > pagination.itemsPerPage,
      currentPage: 1
    }));
  }, [eventsList, searchFilters, pagination.itemsPerPage, dispatch, loading, error]);

  useEffect(() => {
    const paginated = paginateEvents(
      filteredEvents, 
      pagination.currentPage, 
      pagination.itemsPerPage
    );
    setDisplayedEvents(paginated);
  }, [filteredEvents, pagination.currentPage, pagination.itemsPerPage]);


  const handleApplyFilters = () => {
    dispatch(updateSearchFilters(tempFilters));
    setShowFilters(false);
  };

  const handleClearFilters = () => {
    dispatch(clearSearchFilters());
    setTempFilters({
      dateFilter: null,
      eventNameFilter: '',
      eventTypeFilter: null
    });
    setShowFilters(false);
  };

  const handleEventPress = (event) => {
    dispatch(setCurrentEvent(event));
    navigation.navigate(SCREEN_NAMES.EVENT_DETAILS);
  };

  const handleEditEvent = (event) => {
    dispatch(setCurrentEvent(event));
    navigation.replace(SCREEN_NAMES.ADD_EVENT, { eventId: event.id });
  };

  const handleDeleteEvent = (event) => {
    Alert.alert(
      'Delete Event',
      `Are you sure you want to delete "${event.eventName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            dispatch(deleteEventAsync(event.id));
          }
        }
      ]
    );
  };

  const handleLoadMore = () => {
    if (pagination.hasMore) {
      const newPage = pagination.currentPage + 1;
      dispatch(updatePagination({ currentPage: newPage }));
    }
  };

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    dispatch(fetchEvents()).finally(() => {
      setRefreshing(false);
    });
  }, [dispatch]);


  const renderEventCard = ({ item }) => {
    const isVideo = item.eventType === 'Video';
    const attendeesText = item.attendees.length > 0 
      ? item.attendees.slice(0, 3).map(attendee => attendee.name).join(', ') + 
        (item.attendees.length > 3 ? ` and ${item.attendees.length - 3} more` : '')
      : 'No attendees';


    return (
      <TouchableOpacity 
        style={styles.eventCard}
        onPress={() => handleEventPress(item)}
        activeOpacity={0.8}
      >
        {/* Image/Video Thumbnail */}
        <View style={styles.thumbnailContainer}>
          {item.eventFile && item.eventFile.uri ? (
            <Image 
              source={{ uri: item.eventFile.uri }} 
              style={styles.thumbnail}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.thumbnailPlaceholder}>
              <View style={styles.placeholderIconContainer}>
                <Text style={styles.thumbnailPlaceholderText}>
                  {isVideo ? '🎥' : '📷'}
                </Text>
              </View>
              <Text style={styles.placeholderLabel}>
                {isVideo ? 'Video Event' : 'Image Event'}
              </Text>
            </View>
          )}
          
          {/* Play button overlay for videos */}
          {isVideo && (
            <View style={styles.playButtonOverlay}>
              <View style={styles.playButton}>
                <Text style={styles.playButtonText}>▶</Text>
              </View>
            </View>
          )}
        </View>

        {/* Event Details */}
        <View style={styles.eventDetails}>
          <Text style={styles.eventName} numberOfLines={2}>
            {item.eventName}
          </Text>
          <Text style={styles.eventInfo}>
            {formatDate(item.eventDate)} | Attendees {attendeesText}
          </Text>
        </View>

        {/* Action Links */}
        <View style={styles.actionLinks}>
          <TouchableOpacity 
            onPress={() => handleEditEvent(item)}
            style={styles.actionLink}
          >
            <Text style={styles.actionLinkText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => handleDeleteEvent(item)}
            style={styles.actionLink}
          >
            <Text style={styles.actionLinkText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderFiltersModal = () => (
    <Modal
      visible={showFilters}
      transparent
      animationType="slide"
      onRequestClose={() => setShowFilters(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Filter Events</Text>
          
          <Input
            label="Event Name"
            value={tempFilters.eventNameFilter}
            onChangeText={(value) => setTempFilters(prev => ({ ...prev, eventNameFilter: value }))}
            placeholder="Search by event name"
          />
          
          <View style={styles.modalButtons}>
            <Button
              title="Apply Filters"
              onPress={handleApplyFilters}
              style={[styles.modalButton, { backgroundColor: '#000000' }]}
              textStyle={{ color: '#FFFFFF' }}
            />
            <Button
              title="Clear All"
              variant="outline"
              onPress={handleClearFilters}
              style={[styles.modalButton, { backgroundColor: '#000000' }]}
              textStyle={{ color: '#FFFFFF' }}
            />
            <Button
              title="Cancel"
              variant="secondary"
              onPress={() => setShowFilters(false)}
              style={[styles.modalButton, { backgroundColor: '#000000' }]}
              textStyle={{ color: '#FFFFFF' }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateText}>No events found</Text>
      <Text style={styles.emptyStateSubtext}>
        {searchFilters.eventNameFilter || searchFilters.dateFilter || searchFilters.eventTypeFilter
          ? 'Try adjusting your search filters'
          : 'Create your first event to get started'
        }
      </Text>
      <Button
        title="Add New Event"
        onPress={() => navigation.navigate(SCREEN_NAMES.ADD_EVENT)}
        style={[styles.emptyStateButton, { backgroundColor: '#000000' }]}
        textStyle={{ color: '#FFFFFF' }}
      />
    </View>
  );

  const renderFooter = () => {
    if (!pagination.hasMore) return null;
    
    return (
      <View style={styles.footer}>
        <Button
          title="Load More"
          variant="outline"
          onPress={handleLoadMore}
          loading={loading}
          style={{ backgroundColor: '#000000' }}
          textStyle={{ color: '#FFFFFF' }}
        />
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.container}>
        <View style={[styles.header, { paddingTop: Math.max(insets.top, SPACING.SM) }]}>
          <Text style={styles.title}>All Events</Text>
          <Button
            title="Add Event"
            onPress={() => navigation.navigate(SCREEN_NAMES.ADD_EVENT)}
            style={[styles.addButton, { backgroundColor: '#000000' }]}
            textStyle={{ color: '#FFFFFF' }}
          />
        </View>

        {/* Error Display */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Error: {error}</Text>
            <Button
              title="Retry"
              onPress={() => dispatch(fetchEvents())}
              style={[styles.retryButton, { backgroundColor: '#000000' }]}
              textStyle={{ color: '#FFFFFF' }}
            />
          </View>
        )}

        {/* Firebase Test Components */}
        {/* <SimpleFirebaseTest /> */}
        {/* <FirebaseStorageTest /> */}

        {/* <SearchBar
          placeholder="Search events..."
          value={searchFilters.eventNameFilter}
          onChangeText={handleSearch}
          onSearch={() => {}}
          showFilters
          onFilterPress={handleFilterPress}
          style={styles.searchBar}
        /> */}

        <FlatList
          data={displayedEvents}
          renderItem={renderEventCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[COLORS.PRIMARY]}
            />
          }
          ListEmptyComponent={renderEmptyState}
          ListFooterComponent={renderFooter}
          showsVerticalScrollIndicator={false}
        />

        {renderFiltersModal()}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.LG,
    paddingBottom: SPACING.MD,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
    minHeight: 60,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    fontFamily: 'System',
  },
  addButton: {
    minWidth: 100,
    minHeight: 44,
    backgroundColor: COLORS.PRIMARY,
    borderRadius: 8,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBar: {
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.SM,
  },
  listContainer: {
    paddingHorizontal: SPACING.LG,
    paddingTop: SPACING.SM,
  },
  eventCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: SPACING.LG,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  thumbnailContainer: {
    position: 'relative',
    width: '100%',
    height: 200,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    overflow: 'hidden',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  thumbnailPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  placeholderIconContainer: {
    marginBottom: 8,
  },
  thumbnailPlaceholderText: {
    fontSize: 48,
    color: '#CCCCCC',
  },
  placeholderLabel: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
    textAlign: 'center',
  },
  playButtonOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  playButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButtonText: {
    fontSize: 24,
    color: '#000000',
    marginLeft: 4,
  },
  eventDetails: {
    padding: SPACING.MD,
  },
  eventName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: SPACING.XS,
    lineHeight: 24,
  },
  eventInfo: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
  actionLinks: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.MD,
    paddingBottom: SPACING.MD,
    gap: SPACING.LG,
  },
  actionLink: {
    paddingVertical: SPACING.XS,
  },
  actionLinkText: {
    fontSize: 16,
    color: COLORS.PRIMARY,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.XXL,
  },
  emptyStateText: {
    fontSize: FONT_SIZES.LG,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.SM,
  },
  emptyStateSubtext: {
    fontSize: FONT_SIZES.MD,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    marginBottom: SPACING.LG,
  },
  emptyStateButton: {
    minWidth: 150,
  },
  footer: {
    paddingVertical: SPACING.LG,
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: BORDER_RADIUS.LG,
    padding: SPACING.LG,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: FONT_SIZES.LG,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: SPACING.LG,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.LG,
  },
  modalButton: {
    flex: 1,
    marginHorizontal: SPACING.XS,
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    borderColor: '#F44336',
    borderWidth: 1,
    borderRadius: 8,
    padding: SPACING.MD,
    margin: SPACING.MD,
    alignItems: 'center',
  },
  errorText: {
    color: '#D32F2F',
    fontSize: FONT_SIZES.MD,
    textAlign: 'center',
    marginBottom: SPACING.SM,
  },
  retryButton: {
    minWidth: 100,
  },
});

export default AllEventsScreen;
