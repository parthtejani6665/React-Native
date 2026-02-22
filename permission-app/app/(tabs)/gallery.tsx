import { View, Text, Image, StyleSheet, Alert, TouchableOpacity, ScrollView } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import PermissionButton from '../../components/PermissionButton';
import PermissionFallback from '../../components/PermissionFallback';
import { requestGalleryPermission } from '../../services/permissions';

export default function GalleryScreen() {
  const [images, setImages] = useState<string[]>([]);
  const [permissionStatus, setPermissionStatus] = useState<string | null>(null);
  const [accessPrivileges, setAccessPrivileges] = useState<string | null>(null);
  const [blocked, setBlocked] = useState(false);

  async function pickImage() {
    try {
      // Request permission first
      const permissionResult = await requestGalleryPermission();
      setPermissionStatus(permissionResult.status);
      setAccessPrivileges(permissionResult.accessPrivileges || null);
      
      console.log('Gallery permission result:', permissionResult);

      if (permissionResult.status === 'denied') {
        if (!permissionResult.canAskAgain) {
          setBlocked(true);
          Alert.alert(
            'Permission Permanently Denied', 
            'Gallery access is permanently denied. Please enable it in Settings > Privacy & Security > Photos.',
            [{ text: 'OK' }]
          );
        } else {
          Alert.alert(
            'Permission Required', 
            'Gallery access is needed to select photos. Please allow access when prompted.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Try Again', onPress: pickImage }
            ]
          );
        }
        return;
      }

      if (permissionResult.status !== 'granted') {
        Alert.alert(
          'Permission Not Granted', 
          `Gallery permission status: ${permissionResult.status}. Please check your settings.`,
          [{ text: 'OK' }]
        );
        return;
      }

      // Show access level info
      if (permissionResult.accessPrivileges === 'limited') {
        Alert.alert(
          'Limited Access', 
          'You have granted limited photo access. You can select from your chosen photos.',
          [{ text: 'Continue', onPress: () => launchImagePicker() }]
        );
      } else {
        launchImagePicker();
      }
    } catch (error) {
      console.error('Error requesting gallery permission:', error);
      Alert.alert('Error', 'Failed to request gallery permission. Please try again.');
    }
  }

  async function launchImagePicker() {
    try {
      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 1,
        allowsEditing: true,
        aspect: [4, 3],
        allowsMultipleSelection: true, // Enable multiple selection
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const newImages = result.assets.map(asset => asset.uri);
        setImages(prevImages => [...prevImages, ...newImages]);
        Alert.alert('Success', `${result.assets.length} image(s) selected successfully!`);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to access gallery. Please try again.');
    }
  }

  function removeImage(index: number) {
    setImages(prevImages => prevImages.filter((_, i) => i !== index));
  }

  function clearAllImages() {
    Alert.alert(
      'Clear All Images',
      'Are you sure you want to remove all selected images?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear All', style: 'destructive', onPress: () => setImages([]) }
      ]
    );
  }

  // Show permission blocked screen
  if (blocked) {
    return (
      <PermissionFallback message="Gallery permission is blocked. Enable it from Settings to select photos." />
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Gallery Access</Text>
        <Text style={styles.subtitle}>
          Choose images from your device gallery
        {/* </Text>
        {permissionStatus && (
          <View style={styles.permissionInfo}>
            <Text style={styles.permissionStatus}>
              Permission: {permissionStatus}
            </Text>
            {accessPrivileges && (
              <Text style={styles.accessPrivileges}>
                Access Level: {accessPrivileges}
              </Text>
            )}
          </View>
        )} */}
        </Text>
      </View>

      {/* Action Button */}
      <PermissionButton title="Choose Images" onPress={pickImage} />

      {/* Empty State */}
      {images.length === 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>
            No images selected yet
          </Text>
          <Text style={styles.helpText}>
            Tap "Choose Images" to select photos from your gallery
          </Text>
        </View>
      )}

      {/* Images Gallery */}
      {images.length > 0 && (
        <View style={styles.galleryContainer}>
          <View style={styles.galleryHeader}>
            <Text style={styles.galleryTitle}>
              Selected Images ({images.length})
            </Text>
            <TouchableOpacity 
              style={styles.clearAllButton}
              onPress={clearAllImages}
            >
              <Text style={styles.clearAllButtonText}>Clear All</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.imagesGrid}>
            {images.map((imageUri, index) => (
              <View key={index} style={styles.imageItem}>
                <Image source={{ uri: imageUri }} style={styles.gridImage} />
                <TouchableOpacity
                  style={styles.removeImageButton}
                  onPress={() => removeImage(index)}
                >
                  <Text style={styles.removeImageText}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>

          <View style={styles.addMoreContainer}>
            <TouchableOpacity 
              style={styles.addMoreButton}
              onPress={pickImage}
            >
              <Text style={styles.addMoreButtonText}>+ Add More Images</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 20,
    alignItems: 'center',
    paddingTop: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
    color: '#111827',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 8,
  },
  permissionInfo: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#f0f9ff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bae6fd',
  },
  permissionStatus: {
    fontSize: 14,
    color: '#0369a1',
    fontWeight: '500',
    textAlign: 'center',
  },
  accessPrivileges: {
    fontSize: 13,
    color: '#0284c7',
    fontWeight: '400',
    textAlign: 'center',
    marginTop: 4,
  },
  emptyState: {
    marginTop: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: '#6b7280',
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
  },
  helpText: {
    color: '#9ca3af',
    fontSize: 14,
    textAlign: 'center',
  },
  imageCard: {
    marginTop: 24,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#f8fafc',
    elevation: 4, // Android shadow
    shadowColor: '#000', // iOS shadow
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },
  image: {
    width: '100%',
    height: 260,
    resizeMode: 'cover',
  },
  imageInfo: {
    padding: 16,
  },
  imageLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 16,
  },
  imageActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#3b82f6',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  clearButton: {
    backgroundColor: '#ef4444',
  },
  clearButtonText: {
    color: '#fff',
  },
  galleryContainer: {
    marginTop: 24,
  },
  galleryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  galleryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  clearAllButton: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  clearAllButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  imagesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  imageItem: {
    position: 'relative',
    width: '48%',
    aspectRatio: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  gridImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  removeImageButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeImageText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  addMoreContainer: {
    marginTop: 16,
    alignItems: 'center',
  },
  addMoreButton: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#d1d5db',
    borderStyle: 'dashed',
  },
  addMoreButtonText: {
    color: '#6b7280',
    fontSize: 14,
    fontWeight: '500',
  },
});