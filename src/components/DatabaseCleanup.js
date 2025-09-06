import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView
} from 'react-native';
import databaseCleanupService from '../services/databaseCleanupService';
import { COLORS, SPACING, FONT_SIZES } from '../constants';

const DatabaseCleanup = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [collections, setCollections] = useState([]);
  const [lastResult, setLastResult] = useState(null);

  const loadCollections = async () => {
    try {
      setIsLoading(true);
      const collectionsData = await databaseCleanupService.listCollections();
      setCollections(collectionsData);
    } catch (error) {
      Alert.alert('Error', `Failed to load collections: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAllEvents = () => {
    Alert.alert(
      'Delete All Events',
      'This will permanently delete ALL events from the database. This action cannot be undone.\n\nAre you sure you want to continue?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsLoading(true);
              const result = await databaseCleanupService.deleteAllEvents();
              setLastResult(result);
              
              if (result.success) {
                Alert.alert('Success', result.message);
                // Reload collections to update counts
                await loadCollections();
              } else {
                Alert.alert('Error', result.message);
              }
            } catch (error) {
              Alert.alert('Error', `Failed to delete events: ${error.message}`);
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleDeleteCollection = (collectionName) => {
    Alert.alert(
      `Delete ${collectionName}`,
      `This will permanently delete ALL documents from the "${collectionName}" collection. This action cannot be undone.\n\nAre you sure you want to continue?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsLoading(true);
              const result = await databaseCleanupService.deleteAllFromCollection(collectionName);
              setLastResult(result);
              
              if (result.success) {
                Alert.alert('Success', result.message);
                // Reload collections to update counts
                await loadCollections();
              } else {
                Alert.alert('Error', result.message);
              }
            } catch (error) {
              Alert.alert('Error', `Failed to delete collection: ${error.message}`);
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Database Cleanup</Text>
      <Text style={styles.warning}>
        ⚠️ WARNING: These actions will permanently delete data from Firebase. Use with extreme caution!
      </Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Collections Overview</Text>
        <TouchableOpacity
          style={[styles.button, styles.refreshButton]}
          onPress={loadCollections}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? 'Loading...' : 'Refresh Collections'}
          </Text>
        </TouchableOpacity>

        {collections.map((collection, index) => (
          <View key={index} style={styles.collectionItem}>
            <Text style={styles.collectionName}>
              {collection.name}: {collection.count} documents
            </Text>
            <TouchableOpacity
              style={[styles.button, styles.deleteButton]}
              onPress={() => handleDeleteCollection(collection.name)}
              disabled={isLoading}
            >
              <Text style={styles.buttonText}>Delete All</Text>
            </TouchableOpacity>
          </View>
        ))}

        {collections.length === 0 && !isLoading && (
          <Text style={styles.emptyText}>No collections with data found</Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <TouchableOpacity
          style={[styles.button, styles.dangerButton]}
          onPress={handleDeleteAllEvents}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>Delete All Events</Text>
        </TouchableOpacity>
      </View>

      {lastResult && (
        <View style={styles.resultContainer}>
          <Text style={styles.resultTitle}>Last Operation Result:</Text>
          <Text style={[
            styles.resultText,
            lastResult.success ? styles.successText : styles.errorText
          ]}>
            {lastResult.message}
          </Text>
          {lastResult.deletedCount > 0 && (
            <Text style={styles.resultText}>
              Deleted: {lastResult.deletedCount} documents
            </Text>
          )}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
    padding: SPACING.MD,
  },
  title: {
    fontSize: FONT_SIZES.XXL,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    textAlign: 'center',
    marginBottom: SPACING.MD,
  },
  warning: {
    fontSize: FONT_SIZES.SM,
    color: '#D32F2F',
    backgroundColor: '#FFEBEE',
    padding: SPACING.MD,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F44336',
    marginBottom: SPACING.LG,
    textAlign: 'center',
  },
  section: {
    marginBottom: SPACING.LG,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.LG,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.MD,
  },
  button: {
    padding: SPACING.MD,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: SPACING.SM,
  },
  refreshButton: {
    backgroundColor: COLORS.PRIMARY,
  },
  deleteButton: {
    backgroundColor: '#FF9800',
    marginLeft: SPACING.SM,
  },
  dangerButton: {
    backgroundColor: '#F44336',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: FONT_SIZES.MD,
    fontWeight: 'bold',
  },
  collectionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.SURFACE,
    padding: SPACING.MD,
    borderRadius: 8,
    marginBottom: SPACING.SM,
  },
  collectionName: {
    fontSize: FONT_SIZES.MD,
    color: COLORS.TEXT_PRIMARY,
    flex: 1,
  },
  emptyText: {
    fontSize: FONT_SIZES.MD,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  resultContainer: {
    backgroundColor: COLORS.SURFACE,
    padding: SPACING.MD,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  resultTitle: {
    fontSize: FONT_SIZES.MD,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.SM,
  },
  resultText: {
    fontSize: FONT_SIZES.SM,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  successText: {
    color: '#4CAF50',
  },
  errorText: {
    color: '#F44336',
  },
});

export default DatabaseCleanup;
