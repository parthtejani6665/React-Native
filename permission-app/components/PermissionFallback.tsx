import { View, Text, Button } from 'react-native';
import * as Linking from 'expo-linking';

export default function PermissionFallback({ message }: any) {
  return (
    <View>
      <Text style={{ marginBottom: 10 }}>{message}</Text>
      <Button
        title="Open Settings"
        onPress={() => Linking.openSettings()}
      />
    </View>
  );
}