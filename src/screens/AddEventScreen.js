import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  Modal,
  FlatList,
  SafeAreaView,
  StatusBar
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { pick } from '@react-native-documents/picker';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import { addEventAsync, updateEventAsync, clearCurrentEvent } from '../store/slices/eventsSlice';
import { validateEventForm } from '../utils/validation';
import { createEmptyEventForm, getMockExcelData, parseExcelData } from '../utils/helpers';
import { parseExcelFile, parseCSVFile, validateExcelFile, getFileType } from '../utils/excelParser';
import * as Constants from '../constants';
const { SCREEN_NAMES, EVENT_TYPES, COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } = Constants;
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Card from '../components/common/Card';

const AddEventScreen = ({ navigation, route }) => {
  const dispatch = useDispatch();
  const { currentEvent } = useSelector(state => state.events);
  const insets = useSafeAreaInsets();
  
  const [formData, setFormData] = useState(createEmptyEventForm());
  const [errors, setErrors] = useState({});
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showEventTypeModal, setShowEventTypeModal] = useState(false);
  const [showAttendeesModal, setShowAttendeesModal] = useState(false);
  const [attendees, setAttendees] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (route.params?.eventId && currentEvent) {
      setFormData({
        eventName: currentEvent.eventName,
        eventDate: new Date(currentEvent.eventDate),
        eventType: currentEvent.eventType,
        eventFile: currentEvent.eventFile,
        attendees: currentEvent.attendees,
        eventWebLink: currentEvent.eventWebLink
      });
      setAttendees(currentEvent.attendees);
      setIsEditing(true);
    }
  }, [route.params?.eventId, currentEvent]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      handleInputChange('eventDate', selectedDate);
    }
  };

  const handleEventTypeSelect = (eventType) => {
    handleInputChange('eventType', eventType);
    setShowEventTypeModal(false);
  };

  const handleFileUpload = () => {
    // If event type is already set to Image or Video, go directly to the appropriate upload
    if (formData.eventType === 'Image') {
      handleImageUpload();
    } else if (formData.eventType === 'Video') {
      handleVideoUpload();
    } else {
      // Show file type selection modal only if event type is not set or is something else
      Alert.alert(
        'Select File Type',
        'Choose the type of file you want to upload',
        [
          {
            text: 'Image',
            onPress: () => handleImageUpload(),
          },
          {
            text: 'Video',
            onPress: () => handleVideoUpload(),
          },
          {
            text: 'Document',
            onPress: () => handleDocumentUpload(),
          },
          {
            text: 'Cancel',
            style: 'cancel',
          },
        ]
      );
    }
  };

  const handleImageUpload = () => {
    Alert.alert(
      'Select Image Source',
      'Choose how you want to select an image',
      [
        {
          text: 'Camera',
          onPress: () => openCamera(),
        },
        {
          text: 'Gallery',
          onPress: () => openImageLibrary(),
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  const openCamera = () => {
    const options = {
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 1000,
      maxHeight: 1000,
    };

    launchCamera(options, (response) => {
      if (response.didCancel || response.error) {
        return;
      }
      
      if (response.assets && response.assets[0]) {
        const file = response.assets[0];
        handleInputChange('eventFile', {
          uri: file.uri,
          name: file.fileName || 'camera_image.jpg',
          type: file.type,
          size: file.fileSize,
        });
        Alert.alert('Success', 'Image captured successfully!');
      }
    });
  };

  const openImageLibrary = () => {
    const options = {
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 1000,
      maxHeight: 1000,
    };

    launchImageLibrary(options, (response) => {
      if (response.didCancel || response.error) {
        return;
      }
      
      if (response.assets && response.assets[0]) {
        const file = response.assets[0];
        handleInputChange('eventFile', {
          uri: file.uri,
          name: file.fileName || 'gallery_image.jpg',
          type: file.type,
          size: file.fileSize,
        });
        Alert.alert('Success', 'Image selected successfully!');
      }
    });
  };

  const handleVideoUpload = () => {
    const options = {
      mediaType: 'video',
      quality: 0.8,
      maxWidth: 1000,
      maxHeight: 1000,
    };

    launchImageLibrary(options, (response) => {
      if (response.didCancel || response.error) {
        return;
      }
      
      if (response.assets && response.assets[0]) {
        const file = response.assets[0];
        handleInputChange('eventFile', {
          uri: file.uri,
          name: file.fileName || 'video.mp4',
          type: file.type,
          size: file.fileSize,
        });
        Alert.alert('Success', 'Video selected successfully!');
      }
    });
  };

  const handleDocumentUpload = async () => {
    // Temporarily disabled due to compatibility issues
    Alert.alert('Document Upload', 'Document upload functionality is temporarily disabled. Please use Image or Video upload instead.');
  };

  const handleExcelUpload = async () => {
    try {
      // Show file picker for Excel/CSV files
      const [result] = await pick({
        type: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel', 'text/csv'],
        allowMultiSelection: false,
      });

      if (result) {
        const file = result;
        
        // Validate file type
        if (!validateExcelFile(file.name)) {
          Alert.alert('Invalid File', 'Please select a valid Excel (.xlsx, .xls) or CSV file.');
          return;
        }

        // Show loading state
        Alert.alert('Processing', 'Reading Excel file...', [], { cancelable: false });

        // Parse the file based on its type
        const fileType = getFileType(file.name);
        let parseResult;

        if (fileType === 'csv') {
          parseResult = await parseCSVFile(file.uri);
        } else {
          parseResult = await parseExcelFile(file.uri);
        }

        if (parseResult.success) {
          setAttendees(parseResult.attendees);
          handleInputChange('attendees', parseResult.attendees);
          setShowAttendeesModal(false);
          Alert.alert(
            'Success', 
            `${parseResult.message}\n\nFile: ${file.name}\nAttendees: ${parseResult.attendees.length}`
          );
        } else {
          Alert.alert('Error', parseResult.message);
        }
      }
    } catch (error) {
      if (error.code === 'DOCUMENT_PICKER_CANCELED') {
        // User cancelled the picker
        return;
      }
      console.error('Excel upload error:', error);
      Alert.alert('Error', 'Failed to read Excel file. Please try again.');
    }
  };

  const handleSubmit = async () => {
    const validation = validateEventForm({ ...formData, attendees });
    
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    const eventData = {
      ...formData,
      attendees
    };

    try {
      setIsUploading(true);
      
      if (isEditing && currentEvent) {
        await dispatch(updateEventAsync({ id: currentEvent.id, ...eventData })).unwrap();
        Alert.alert('Success', 'Event updated successfully!');
      } else {
        await dispatch(addEventAsync(eventData)).unwrap();
        Alert.alert('Success', 'Event created successfully!');
      }

      // Reset form
      setFormData(createEmptyEventForm());
      setAttendees([]);
      setErrors({});
      setIsEditing(false);
      dispatch(clearCurrentEvent());
      
      // Navigate to All Events and reset navigation stack
      navigation.reset({
        index: 0,
        routes: [{ name: SCREEN_NAMES.ALL_EVENTS }],
      });
    } catch (error) {
      Alert.alert('Error', error || 'Failed to save event. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleViewAllEvents = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: SCREEN_NAMES.ALL_EVENTS }],
    });
  };

  const renderEventTypeModal = () => (
    <Modal
      visible={showEventTypeModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowEventTypeModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Select Event Type</Text>
          {Object.values(EVENT_TYPES).map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.modalOption,
                formData.eventType === type && styles.selectedOption
              ]}
              onPress={() => handleEventTypeSelect(type)}
            >
              <Text style={[
                styles.modalOptionText,
                formData.eventType === type && styles.selectedOptionText
              ]}>
                {type}
              </Text>
            </TouchableOpacity>
          ))}
          <Button
            title="Cancel"
            variant="primary"
            onPress={() => setShowEventTypeModal(false)}
            style={[styles.modalButton, { backgroundColor: '#000000' }]}
            textStyle={{ color: '#FFFFFF' }}
          />
        </View>
      </View>
    </Modal>
  );

  const renderAttendeesModal = () => (
    <Modal
      visible={showAttendeesModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowAttendeesModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Attendees ({attendees.length})</Text>
          <FlatList
            data={attendees}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.attendeeItem}>
                <Text style={styles.attendeeName}>{item.name}</Text>
                <Text style={styles.attendeeMobile}>{item.mobile}</Text>
              </View>
            )}
            style={styles.attendeesList}
          />
          <View style={styles.modalButtons}>
            <Button
              title="Import Excel/CSV"
              onPress={handleExcelUpload}
              style={[styles.modalButton, { backgroundColor: '#000000' }]}
              textStyle={{ color: '#FFFFFF' }}
            />
            <Button
              title="Use Sample Data"
              variant="primary"
              onPress={() => {
                const mockData = getMockExcelData();
                const parsedAttendees = parseExcelData(mockData);
                setAttendees(parsedAttendees);
                handleInputChange('attendees', parsedAttendees);
                setShowAttendeesModal(false);
                Alert.alert('Success', `Sample data imported! ${parsedAttendees.length} attendees loaded.`);
              }}
              style={[styles.modalButton, { backgroundColor: '#000000' }]}
              textStyle={{ color: '#FFFFFF' }}
            />
            <Button
              title="Close"
              variant="primary"
              onPress={() => setShowAttendeesModal(false)}
              style={[styles.modalButton, { backgroundColor: '#000000' }]}
              textStyle={{ color: '#FFFFFF' }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <ScrollView style={styles.container}>
        <View style={[styles.content, { paddingTop: Math.max(insets.top, SPACING.MD) }]}>
        <Text style={styles.title}>
          {isEditing ? 'Edit Event' : 'Add New Event'}
        </Text>

        <Card>
          <Input
            label="Event Name"
            value={formData.eventName}
            onChangeText={(value) => handleInputChange('eventName', value)}
            placeholder="Enter event name"
            error={errors.eventName}
            required
          />

          <View>
            <Text style={styles.label}>Event Date *</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.dateText}>
                {formData.eventDate.toLocaleDateString()}
              </Text>
            </TouchableOpacity>
            {errors.eventDate && (
              <Text style={styles.errorText}>{errors.eventDate}</Text>
            )}
          </View>

          <View>
            <Text style={styles.label}>Event Type *</Text>
            <TouchableOpacity
              style={styles.typeButton}
              onPress={() => setShowEventTypeModal(true)}
            >
              <Text style={styles.typeText}>{formData.eventType}</Text>
              <Text style={styles.dropdownIcon}>▼</Text>
            </TouchableOpacity>
            {errors.eventType && (
              <Text style={styles.errorText}>{errors.eventType}</Text>
            )}
          </View>

          <Button
            title="Select File"
            variant="primary"
            onPress={handleFileUpload}
            style={[styles.uploadButton, { backgroundColor: '#000000' }]}
            textStyle={{ color: '#FFFFFF' }}
            icon="⬆"
          />

          {formData.eventFile && (
            <View style={styles.fileDisplay}>
              <Text style={styles.fileLabel}>Selected File:</Text>
              <View style={styles.fileInfo}>
                <Text style={styles.fileName}>{formData.eventFile.name}</Text>
                <Text style={styles.fileSize}>
                  {formData.eventFile.size ? `${(formData.eventFile.size / 1024).toFixed(1)} KB` : ''}
                </Text>
              </View>
              <Button
                title="Remove File"
                variant="error"
                size="small"
                onPress={() => handleInputChange('eventFile', null)}
                style={styles.removeFileButton}
              />
            </View>
          )}

          <View>
            <Text style={styles.label}>Attendees ({attendees.length})</Text>
            <Button
              title={attendees.length > 0 
                ? `${attendees.length} attendees imported` 
                : 'Select File'
              }
              variant="primary"
              onPress={() => setShowAttendeesModal(true)}
              style={[styles.attendeesButton, { backgroundColor: '#000000' }]}
              textStyle={{ color: '#FFFFFF' }}
              icon="⬆"
            />
            {errors.attendees && (
              <Text style={styles.errorText}>{errors.attendees}</Text>
            )}
          </View>

          <Input
            label="Event Web Link"
            value={formData.eventWebLink}
            onChangeText={(value) => handleInputChange('eventWebLink', value)}
            placeholder="https://example.com"
            keyboardType="url"
            error={errors.eventWebLink}
          />

          <Button
            title={isUploading ? 'Uploading...' : (isEditing ? 'Update Event' : 'Submit')}
            onPress={handleSubmit}
            loading={isUploading}
            disabled={isUploading}
            style={[styles.submitButton, { backgroundColor: '#000000' }]}
            textStyle={{ color: '#FFFFFF' }}
            fullWidth
          />

          <Button
            title="View All Events"
            variant="primary"
            onPress={handleViewAllEvents}
            style={[styles.viewAllButton, { backgroundColor: '#000000' }]}
            textStyle={{ color: '#FFFFFF' }}
            fullWidth
          />
        </Card>
      </View>

      {showDatePicker && (
        <DateTimePicker
          value={formData.eventDate}
          mode="date"
          display="default"
          onChange={handleDateChange}
          minimumDate={new Date()}
        />
      )}

        {renderEventTypeModal()}
        {renderAttendeesModal()}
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
  title: {
    fontSize: FONT_SIZES.XXL,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    textAlign: 'center',
    marginBottom: SPACING.LG,
  },
  label: {
    fontSize: FONT_SIZES.MD,
    fontWeight: '600',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  dateButton: {
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    borderRadius: 8,
    padding: SPACING.MD,
    backgroundColor: COLORS.SURFACE,
  },
  dateText: {
    fontSize: FONT_SIZES.MD,
    color: COLORS.TEXT_PRIMARY,
  },
  typeButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    borderRadius: 8,
    padding: SPACING.MD,
    backgroundColor: COLORS.SURFACE,
  },
  typeText: {
    fontSize: FONT_SIZES.MD,
    color: COLORS.TEXT_PRIMARY,
  },
  dropdownIcon: {
    fontSize: FONT_SIZES.SM,
    color: COLORS.TEXT_SECONDARY,
  },
  uploadButton: {
    marginVertical: SPACING.SM,
  },
  fileDisplay: {
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: BORDER_RADIUS.MD,
    padding: SPACING.MD,
    marginVertical: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  fileLabel: {
    fontSize: FONT_SIZES.SM,
    fontWeight: '600',
    color: COLORS.TEXT_SECONDARY,
    marginBottom: SPACING.XS,
  },
  fileInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.SM,
  },
  fileName: {
    fontSize: FONT_SIZES.MD,
    color: COLORS.TEXT_PRIMARY,
    flex: 1,
  },
  fileSize: {
    fontSize: FONT_SIZES.SM,
    color: COLORS.TEXT_SECONDARY,
  },
  removeFileButton: {
    alignSelf: 'flex-start',
  },
  attendeesButton: {
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    borderRadius: 8,
    padding: SPACING.MD,
    backgroundColor: COLORS.SURFACE,
  },
  attendeesText: {
    fontSize: FONT_SIZES.MD,
    color: COLORS.TEXT_PRIMARY,
  },
  submitButton: {
    marginTop: SPACING.LG,
  },
  viewAllButton: {
    marginTop: SPACING.SM,
  },
  errorText: {
    fontSize: FONT_SIZES.SM,
    color: COLORS.ERROR,
    marginTop: SPACING.XS,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: 12,
    padding: SPACING.LG,
    width: '80%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: FONT_SIZES.LG,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: SPACING.MD,
  },
  modalOption: {
    padding: SPACING.MD,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },
  selectedOption: {
    backgroundColor: COLORS.PRIMARY,
  },
  modalOptionText: {
    fontSize: FONT_SIZES.MD,
    color: COLORS.TEXT_PRIMARY,
  },
  selectedOptionText: {
    color: COLORS.SURFACE,
  },
  modalButton: {
    marginTop: SPACING.SM,
  },
  modalButtons: {
    flexDirection: 'column',
    gap: SPACING.SM,
  },
  attendeesList: {
    maxHeight: 200,
    marginBottom: SPACING.MD,
  },
  attendeeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: SPACING.SM,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },
  attendeeName: {
    fontSize: FONT_SIZES.MD,
    color: COLORS.TEXT_PRIMARY,
  },
  attendeeMobile: {
    fontSize: FONT_SIZES.SM,
    color: COLORS.TEXT_SECONDARY,
  },
});

export default AddEventScreen;
