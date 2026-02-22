import { View, Text, StyleSheet, Image } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef, useState } from 'react';
import PermissionButton from '../../components/PermissionButton';
import PermissionFallback from '../../components/PermissionFallback';
import CameraShutter from '../../components/CameraShutter';

export default function CameraScreen() {
  const cameraRef = useRef<CameraView>(null);

  const [permission, requestPermission] = useCameraPermissions();
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  // STEP 1: Permission handling
  if (!permission) return null;

  if (!permission.granted) {
    if (!permission.canAskAgain) {
      return (
        <PermissionFallback message="Camera permission is blocked. Enable it from settings." />
      );
    }

    return (
      <View style={styles.center}>
        <Text style={styles.title}>Camera Access</Text>
        <PermissionButton
          title="Allow Camera"
          onPress={requestPermission}
        />
      </View>
    );
  }

  // STEP 2: If photo is taken → PREVIEW SCREEN
  if (photoUri) {
    return (
      <View style={styles.previewContainer}>
        <Image source={{ uri: photoUri }} style={styles.preview} />

        <View style={styles.previewActions}>
          <PermissionButton
            title="Retake"
            onPress={() => setPhotoUri(null)}
          />

          <PermissionButton
            title="Use Photo"
            onPress={() => console.log('Photo selected:', photoUri)}
          />
        </View>
      </View>
    );
  }

  // STEP 3: Camera live view
  async function takePhoto() {
    if (!cameraRef.current) return;

    const photo = await cameraRef.current.takePictureAsync({
      quality: 1,
    });

    setPhotoUri(photo.uri);
  }

  return (
    <View style={{ flex: 1 }}>
      <CameraView ref={cameraRef} style={{ flex: 1 }} />
      <CameraShutter onPress={takePhoto} />
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 16,
  },
  previewContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  preview: {
    flex: 1,
  },
  previewActions: {
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#000',
  },
});