import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  StatusBar,
  Image,
  Dimensions
} from 'react-native';
import Video from 'react-native-video';
import { useDispatch, useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { setCurrentEvent, clearCurrentEvent } from '../store/slices/eventsSlice';
import { formatDateTime } from '../utils/helpers';
import * as Constants from '../constants';
const { SCREEN_NAMES, COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } = Constants;
import Button from '../components/common/Button';
import Card from '../components/common/Card';

const EventDetailsScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { currentEvent } = useSelector(state => state.events);
  const insets = useSafeAreaInsets();
  const [videoLoading, setVideoLoading] = useState(true);

  // Reset video loading state when event changes
  useEffect(() => {
    if (currentEvent && currentEvent.eventType === 'Video') {
      setVideoLoading(true);
    }
  }, [currentEvent]);

  if (!currentEvent) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <View style={styles.container}>
          <View style={[styles.errorContainer, { paddingTop: Math.max(insets.top, SPACING.MD) }]}>
            <Text style={styles.errorText}>No event selected</Text>
            <Button
              title="Go Back"
              onPress={() => navigation.goBack()}
              style={styles.errorButton}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const handleEditEvent = () => {
    navigation.replace(SCREEN_NAMES.ADD_EVENT, { eventId: currentEvent.id });
  };

  const handleGoBack = () => {
    dispatch(clearCurrentEvent());
    navigation.goBack();
  };

  const renderAttendeesList = () => {
    if (!currentEvent.attendees || currentEvent.attendees.length === 0) {
      return (
        <Text style={styles.noAttendeesText}>No attendees imported</Text>
      );
    }

    return currentEvent.attendees.map((attendee, index) => (
      <View key={attendee.id || `attendee-${index}-${attendee.name}-${attendee.mobile}`} style={styles.attendeeItem}>
        <View style={styles.attendeeInfo}>
          <Text style={styles.attendeeName}>{attendee.name}</Text>
          <Text style={styles.attendeeMobile}>{attendee.mobile}</Text>
        </View>
      </View>
    ));
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <ScrollView style={styles.container}>
        <View style={[styles.content, { paddingTop: Math.max(insets.top, SPACING.MD) }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Event Details</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Full-width media display */}
        <View style={styles.mediaContainer}>
          {currentEvent.eventFile && currentEvent.eventFile.uri ? (
            currentEvent.eventType === 'Video' ? (
              <View style={styles.videoContainer}>
                <Video
                  source={{ uri: currentEvent.eventFile.uri }}
                  style={styles.fullWidthMedia}
                  controls={true}
                  resizeMode="cover"
                  repeat={true}
                  paused={false}
                  muted={false}
                  volume={1.0}
                  rate={1.0}
                  ignoreSilentSwitch="ignore"
                  playInBackground={false}
                  playWhenInactive={false}
                  onError={(error) => {
                    console.log('Video error:', error);
                    Alert.alert('Video Error', 'Failed to load video');
                    setVideoLoading(false);
                  }}
                  onLoad={() => {
                    console.log('Video loaded successfully');
                    setVideoLoading(false);
                  }}
                  onBuffer={(data) => {
                    console.log('Video buffering:', data);
                  }}
                />
                {videoLoading && (
                  <View style={styles.videoLoadingOverlay}>
                    <Text style={styles.videoLoadingText}>Loading video...</Text>
                  </View>
                )}
              </View>
            ) : (
              <Image 
                source={{ uri: currentEvent.eventFile.uri }} 
                style={styles.fullWidthMedia}
                resizeMode="cover"
              />
            )
          ) : (
            <View style={styles.mediaPlaceholder}>
              <Text style={styles.mediaPlaceholderText}>
                {currentEvent.eventType === 'Video' ? '🎥' : '📷'}
              </Text>
            </View>
          )}
        </View>

        <Card style={styles.mainCard}>

          <View style={styles.eventDetails}>
            <Text style={styles.eventName}>{currentEvent.eventName}</Text>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Event Date:</Text>
              <Text style={styles.detailValue}>
                {formatDateTime(currentEvent.eventDate)}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Event Type:</Text>
              <View style={styles.eventTypeContainer}>
                <Text style={styles.eventTypeText}>{currentEvent.eventType}</Text>
              </View>
            </View>

            {currentEvent.eventWebLink && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Web Link:</Text>
                <TouchableOpacity
                  onPress={() => Alert.alert('Web Link', currentEvent.eventWebLink)}
                >
                  <Text style={styles.webLinkText}>
                    {currentEvent.eventWebLink}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Created:</Text>
              <Text style={styles.detailValue}>
                {formatDateTime(currentEvent.createdAt)}
              </Text>
            </View>

            {currentEvent.updatedAt && currentEvent.updatedAt !== currentEvent.createdAt && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Last Updated:</Text>
                <Text style={styles.detailValue}>
                  {formatDateTime(currentEvent.updatedAt)}
                </Text>
              </View>
            )}
          </View>
        </Card>

        <Card style={styles.attendeesCard}>
          <Text style={styles.sectionTitle}>
            Attendees ({currentEvent.attendees.length})
          </Text>
          <View style={styles.attendeesList}>
            {renderAttendeesList()}
          </View>
        </Card>

        <View style={styles.actions}>
          <Button
            title="Edit Event"
            onPress={handleEditEvent}
            style={styles.actionButton}
            fullWidth
          />
          <Button
            title="Back to All Events"
            variant="outline"
            onPress={() => navigation.reset({
              index: 0,
              routes: [{ name: SCREEN_NAMES.ALL_EVENTS }],
            })}
            style={styles.actionButton}
            fullWidth
          />
        </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  content: {
    padding: SPACING.MD,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.LG,
  },
  backButton: {
    padding: SPACING.SM,
  },
  backButtonText: {
    fontSize: FONT_SIZES.MD,
    color: COLORS.PRIMARY,
    fontWeight: '600',
  },
  title: {
    fontSize: FONT_SIZES.XXL,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
  },
  placeholder: {
    width: 60,
  },
  mainCard: {
    marginBottom: SPACING.MD,
  },
  mediaContainer: {
    width: '100%',
    marginBottom: SPACING.MD,
  },
  videoContainer: {
    position: 'relative',
    width: '100%',
  },
  fullWidthMedia: {
    width: '100%',
    height: 250,
    backgroundColor: '#000',
  },
  videoLoadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoLoadingText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  mediaPlaceholder: {
    width: '100%',
    height: 250,
    backgroundColor: COLORS.BACKGROUND,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaPlaceholderText: {
    fontSize: 48,
    color: '#CCCCCC',
  },
  eventImageContainer: {
    alignItems: 'center',
    marginBottom: SPACING.LG,
  },
  eventImage: {
    width: 120,
    height: 120,
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: BORDER_RADIUS.LG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholder: {
    fontSize: 48,
  },
  eventDetails: {
    marginBottom: SPACING.MD,
  },
  eventName: {
    fontSize: FONT_SIZES.XXL,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    textAlign: 'center',
    marginBottom: SPACING.LG,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.MD,
    paddingVertical: SPACING.SM,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },
  detailLabel: {
    fontSize: FONT_SIZES.MD,
    fontWeight: '600',
    color: COLORS.TEXT_PRIMARY,
    flex: 1,
  },
  detailValue: {
    fontSize: FONT_SIZES.MD,
    color: COLORS.TEXT_SECONDARY,
    flex: 2,
    textAlign: 'right',
  },
  eventTypeContainer: {
    backgroundColor: COLORS.PRIMARY,
    paddingHorizontal: SPACING.SM,
    paddingVertical: SPACING.XS,
    borderRadius: BORDER_RADIUS.SM,
  },
  eventTypeText: {
    fontSize: FONT_SIZES.SM,
    color: COLORS.SURFACE,
    fontWeight: '600',
  },
  webLinkText: {
    fontSize: FONT_SIZES.MD,
    color: COLORS.PRIMARY,
    textDecorationLine: 'underline',
    flex: 2,
    textAlign: 'right',
  },
  attendeesCard: {
    marginBottom: SPACING.MD,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.LG,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.MD,
  },
  attendeesList: {
    maxHeight: 300,
  },
  attendeeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.SM,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },
  attendeeInfo: {
    flex: 1,
  },
  attendeeName: {
    fontSize: FONT_SIZES.MD,
    fontWeight: '600',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  attendeeMobile: {
    fontSize: FONT_SIZES.SM,
    color: COLORS.TEXT_SECONDARY,
  },
  noAttendeesText: {
    fontSize: FONT_SIZES.MD,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    fontStyle: 'italic',
    paddingVertical: SPACING.LG,
  },
  actions: {
    marginTop: SPACING.LG,
  },
  actionButton: {
    marginBottom: SPACING.SM,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.LG,
  },
  errorText: {
    fontSize: FONT_SIZES.LG,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    marginBottom: SPACING.LG,
  },
  errorButton: {
    minWidth: 120,
  },
});

export default EventDetailsScreen;
