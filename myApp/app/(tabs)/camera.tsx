import { View, Image, Text, TouchableOpacity, StyleSheet } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useRef, useState } from "react";

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [photo, setPhoto] = useState<string | null>(null);

  if (!permission?.granted) {
    return (
      <View style={styles.center}>
        <Text onPress={requestPermission}>Grant Camera Permission</Text>
      </View>
    );
  }

  const takePhoto = async () => {
    const result = await cameraRef.current?.takePictureAsync();
    setPhoto(result?.uri ?? null);
  };

  return (
    <View style={styles.container}>
      {!photo ? (
        <>
          {/* CAMERA VIEW */}
          <CameraView ref={cameraRef} style={styles.camera} />

          {/* SHUTTER BUTTON */}
          <View style={styles.controls}>
            <TouchableOpacity
              style={styles.outerButton}
              onPress={takePhoto}
              activeOpacity={0.8}
            >
              <View style={styles.innerButton} />
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <>
          {/* IMAGE PREVIEW */}
          <Image source={{ uri: photo }} style={styles.camera} />

          {/* RETAKE BUTTON */}
          <View style={styles.controls}>
            <TouchableOpacity
              style={styles.retakeButton}
              onPress={() => setPhoto(null)}
            >
              <Text style={styles.retakeText}>Retake</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "black",
  },
  camera: {
    flex: 1,
  },
  controls: {
    position: "absolute",
    bottom: 40,
    width: "100%",
    alignItems: "center",
  },

  // OUTER CIRCLE
  outerButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 5,
    borderColor: "white",
    justifyContent: "center",
    alignItems: "center",
  },

  // INNER CIRCLE
  innerButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "white",
  },

  // RETAKE
  retakeButton: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
  },
  retakeText: {
    color: "white",
    fontSize: 16,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
