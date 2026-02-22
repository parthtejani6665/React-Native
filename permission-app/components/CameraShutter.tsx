import { TouchableOpacity, StyleSheet, View } from 'react-native';

export default function CameraShutter({ onPress }: any) {
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onPress} style={styles.outer}>
        <View style={styles.inner} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
  },
  outer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 5,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
  },
});