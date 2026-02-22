import { View, Text, FlatList, Pressable } from 'react-native';
import { router } from 'expo-router';

const PRODUCTS = [
  { id: '1', name: 'iPhone' },
  { id: '2', name: 'Laptop' },
  { id: '3', name: 'Headphones' },
];

export default function ProductsScreen() {
  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={PRODUCTS}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable
            style={{ padding: 16, borderBottomWidth: 1 }}
            onPress={() => router.push(`/products/${item.id}`)}
          >
            <Text style={{ fontSize: 18 }}>{item.name}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}
