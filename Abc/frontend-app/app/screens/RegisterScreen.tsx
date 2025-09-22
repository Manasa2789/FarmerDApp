import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [farmerId, setFarmerId] = useState('');
  const [cooperative, setCooperative] = useState('');
  const [aadhaar, setAadhaar] = useState('');

  const handleRegister = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/farmer/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, farmer_id: farmerId, cooperative, aadhaar }),
      });
      const data = await response.json();
      if (response.ok) {
        Alert.alert('Success', 'Registration complete!');
      } else {
        Alert.alert('Error', data.error || 'Registration failed');
      }
    } catch (err) {
      Alert.alert('Error', 'Network error');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Farmer Registration</Text>
      <TextInput style={styles.input} placeholder="Name" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Farmer ID" value={farmerId} onChangeText={setFarmerId} />
      <TextInput style={styles.input} placeholder="Cooperative" value={cooperative} onChangeText={setCooperative} />
      <TextInput style={styles.input} placeholder="Aadhaar/Alt ID" value={aadhaar} onChangeText={setAadhaar} />
      <Button title="Register" onPress={handleRegister} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 5, padding: 10, marginBottom: 15 },
});
