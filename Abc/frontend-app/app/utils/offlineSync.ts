import AsyncStorage from '@react-native-async-storage/async-storage';

export async function saveHarvestEventOffline(event: any) {
  try {
    const events = await AsyncStorage.getItem('offlineHarvestEvents');
    const eventsArr = events ? JSON.parse(events) : [];
    eventsArr.push(event);
    await AsyncStorage.setItem('offlineHarvestEvents', JSON.stringify(eventsArr));
  } catch (err) {
    console.error('Offline save error:', err);
  }
}

export async function syncHarvestEventsOnline() {
  try {
    const events = await AsyncStorage.getItem('offlineHarvestEvents');
    const eventsArr = events ? JSON.parse(events) : [];
    for (const event of eventsArr) {
      try {
        await fetch('http://localhost:4000/api/harvest/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(event),
        });
      } catch (err) {
        console.error('Sync error:', err);
        return false;
      }
    }
    await AsyncStorage.removeItem('offlineHarvestEvents');
    return true;
  } catch (err) {
    console.error('Sync error:', err);
    return false;
  }
}
