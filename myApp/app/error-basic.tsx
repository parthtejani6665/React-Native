import { View, Text, Button, ActivityIndicator } from 'react-native';
import { useEffect, useState } from 'react';

export default function ErrorBasicScreen() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('https://wrong-url.com/data');

      if (!response.ok) {
        throw new Error('Server error');
      }

      const result = await response.json();
      setData(result);
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <ActivityIndicator size="large" />;
  }

  if (error) {
    return (
      <View style={{ padding: 20 }}>
        <Text style={{ color: 'red' }}>{error}</Text>
        <Button title="Retry" onPress={fetchData} />
      </View>
    );
  }

  return <Text>Data Loaded Successfully 🎉</Text>;
}