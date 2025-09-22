import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, Image, ScrollView } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import NetInfo from '@react-native-community/netinfo';
import { saveHarvestEventOffline, syncHarvestEventsOnline } from '../utils/offlineSync';

export default function HarvestEventScreen() {
  const [farmerId, setFarmerId] = useState('');
  const [crop, setCrop] = useState('');
  const [quantity, setQuantity] = useState('');
  const [condition, setCondition] = useState('');
  const [gpsLat, setGpsLat] = useState('');
  const [gpsLong, setGpsLong] = useState('');
  const [photos, setPhotos] = useState<Array<{ uri: string; lat: number; long: number }>>([]);

  const handlePhotoCapture = async () => {
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    const { status: locationStatus } = await Location.requestForegroundPermissionsAsync();
    if (cameraStatus !== 'granted' || locationStatus !== 'granted') {
      Alert.alert('Permission required', 'Camera and location permissions are needed.');
      return;
    }
    // Only allow camera capture, no gallery
    const imageResult = await ImagePicker.launchCameraAsync({ quality: 0.5, allowsEditing: false });
    if (!imageResult.canceled && imageResult.assets && imageResult.assets.length > 0) {
      // Enforce geo-tagging: must have location
      const location = await Location.getCurrentPositionAsync({});
      if (!location || !location.coords) {
        Alert.alert('Error', 'Could not get GPS location.');
        return;
      }
      const asset = imageResult.assets[0];
      setPhotos([...photos, { uri: asset.uri, lat: location.coords.latitude, long: location.coords.longitude }]);
      setGpsLat(location.coords.latitude.toString());
      setGpsLong(location.coords.longitude.toString());
    }
  };

  const handleSubmit = async () => {
    const event = {
      farmer_id: farmerId,
      crop,
      quantity,
      condition,
      gps_lat: gpsLat,
      gps_long: gpsLong,
      photos: JSON.stringify(photos),
      timestamp: new Date().toISOString(),
    };
    const netState = await NetInfo.fetch();
    if (netState.isConnected) {
      try {
        await syncHarvestEventsOnline(); // Try syncing any offline events first
        const response = await fetch('http://localhost:4000/api/harvest/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(event),
        });
        const data = await response.json();
        if (response.ok) {
          Alert.alert('Success', 'Harvest event submitted!');
          setPhotos([]);
        } else {
          Alert.alert('Error', data.error || 'Submission failed');
        }
      } catch (err) {
        Alert.alert('Error', 'Network error');
      }
    } else {
      await saveHarvestEventOffline(event);
      Alert.alert('Offline', 'No internet. Event saved locally and will sync when online.');
      setPhotos([]);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Harvest Event Submission</Text>
      <TextInput style={styles.input} placeholder="Farmer ID" value={farmerId} onChangeText={setFarmerId} />
      <TextInput style={styles.input} placeholder="Crop/Herb" value={crop} onChangeText={setCrop} />
      <TextInput style={styles.input} placeholder="Quantity (kg)" value={quantity} onChangeText={setQuantity} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Condition (fresh/dry)" value={condition} onChangeText={setCondition} />
      <TextInput style={styles.input} placeholder="GPS Latitude" value={gpsLat} onChangeText={setGpsLat} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="GPS Longitude" value={gpsLong} onChangeText={setGpsLong} keyboardType="numeric" />
      <Button title="Capture Geo-tagged Photo" onPress={handlePhotoCapture} />
      {photos.length > 0 && (
        <View style={{ marginVertical: 10 }}>
          <Text>Photos:</Text>
          {photos.map((photo, idx) => (
            <View key={idx} style={{ marginBottom: 10 }}>
              <Image source={{ uri: photo.uri }} style={{ width: 100, height: 100 }} />
              <Text>Lat: {photo.lat}, Long: {photo.long}</Text>
            </View>
          ))}
        </View>
      )}
      <Button title="Submit Harvest" onPress={handleSubmit} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 5, padding: 10, marginBottom: 15 },
});
