import { View, Text, Button } from 'react-native';
import { router } from 'expo-router';

export default function ExploreHome() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: 22 }}>🔍 Explore Home</Text>

      <Button
        title="Go to Details"
        onPress={() => router.push('/explore/details')}
      />
    </View>
  );
}
