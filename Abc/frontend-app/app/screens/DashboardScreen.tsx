
import React, { useState } from 'react';
import { View, Text, TextInput, Button, FlatList, StyleSheet } from 'react-native';

type HarvestEvent = {
  id: number;
  crop: string;
  quantity: number;
  condition: string;
  gps_lat: number;
  gps_long: number;
  timestamp: string;
  photos: string;
};


export default function DashboardScreen() {
  const [farmerId, setFarmerId] = useState('');
  const [events, setEvents] = useState<HarvestEvent[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:4000/api/dashboard/history/${farmerId}`);
      const data = await response.json();
      setEvents(data.events || []);
    } catch (err) {
      setEvents([]);
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Harvest History Dashboard</Text>
      <TextInput style={styles.input} placeholder="Farmer ID" value={farmerId} onChangeText={setFarmerId} />
      <Button title="Fetch History" onPress={fetchHistory} />
      {loading ? <Text>Loading...</Text> : null}
      <FlatList
        data={events}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.eventCard}>
            <Text>Crop: {item.crop}</Text>
            <Text>Quantity: {item.quantity} kg</Text>
            <Text>Condition: {item.condition}</Text>
            <Text>GPS: {item.gps_lat}, {item.gps_long}</Text>
            <Text>Timestamp: {item.timestamp}</Text>
            <Text>Photos: {item.photos}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 5, padding: 10, marginBottom: 15 },
  eventCard: { borderWidth: 1, borderColor: '#eee', borderRadius: 5, padding: 10, marginBottom: 10 },
});
