import { View, Text, Button } from 'react-native';
import { router } from 'expo-router';

export default function NotFoundScreen() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: 24, marginBottom: 8 }}>
        🚫 Page Not Found
      </Text>
      <Text style={{ marginBottom: 16 }}>
        The screen you’re looking for doesn’t exist.
      </Text>

      <Button
        title="Go Home"
        onPress={() => router.replace('/')}
      />
    </View>
  );
}
