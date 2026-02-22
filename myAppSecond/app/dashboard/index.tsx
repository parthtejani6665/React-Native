import { View, Text } from 'react-native';
import { Link } from 'expo-router';

export default function DashboardHome() {
  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 18 }}>📊 Dashboard Home</Text>

      <Link href="/dashboard/settings">
        Go to Settings
      </Link>
    </View>
  );
}
