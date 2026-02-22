import { View, Button, Image, StyleSheet } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";

export default function ImagePickerScreen() {
  const [image, setImage] = useState<string | null>(null);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  return (
    <View style={styles.container}>
      {/* IMAGE PREVIEW */}
      {image && <Image source={{ uri: image }} style={styles.image} />}

      {/* BUTTON */}
      <View style={styles.buttonContainer}>
        <Button
          title={image ? "Pick Another Image" : "Pick Image"}
          onPress={pickImage}
        />
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "black",
  },
  image: {
    flex: 1,                // 👈 full screen image
    resizeMode: "contain",
  },
  buttonContainer: {
    position: "absolute",
    bottom: 30,             // 👈 bottom center
    alignSelf: "center",
  },
});
