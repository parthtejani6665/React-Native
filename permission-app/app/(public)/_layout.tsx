import { Slot } from 'expo-router';
import { View, Text } from 'react-native';

export default function PublicLayout() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
      <Text style={{ fontSize: 20, marginBottom: 20 }}> 
      </Text>

      <Slot />
    </View>
  );
}
