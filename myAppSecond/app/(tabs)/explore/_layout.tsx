import { Stack } from 'expo-router';

export default function ExploreLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{ title: 'Explore Home' }}
      />
      <Stack.Screen
        name="details"
        options={{ title: 'Explore Details' }}
      />
    </Stack>
  );
}
