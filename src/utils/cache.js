import AsyncStorage from '@react-native-async-storage/async-storage';

export async function getCached(key) {
  const raw = await AsyncStorage.getItem(`cache:${key}`);
  if (!raw) return null;
  try { const { data, exp } = JSON.parse(raw); if (Date.now() > exp) return null; return data; } catch { return null; }
}
export async function setCached(key, data, ttlMs) {
  const exp = Date.now() + ttlMs;
  await AsyncStorage.setItem(`cache:${key}`, JSON.stringify({ data, exp }));
}
