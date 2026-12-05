import AsyncStorage from '@react-native-async-storage/async-storage';

export type Field = { id: string; name: string; lat: number; lon: number };
const KEY = 'fields.v1';

export async function loadFields(): Promise<Field[]> {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : [];
}
export async function saveFields(fields: Field[]) {
  await AsyncStorage.setItem(KEY, JSON.stringify(fields));
}

// Обласні центри для швидкого вибору місця (поки без карти).
export const PRESETS: { name: string; lat: number; lon: number }[] = [
  { name: 'Київська обл.', lat: 50.45, lon: 30.52 },
  { name: 'Полтавська обл.', lat: 49.59, lon: 34.55 },
  { name: 'Вінницька обл.', lat: 49.23, lon: 28.47 },
  { name: 'Харківська обл.', lat: 49.99, lon: 36.23 },
  { name: 'Одеська обл.', lat: 46.48, lon: 30.72 },
  { name: 'Львівська обл.', lat: 49.84, lon: 24.03 },
  { name: 'Дніпропетровська обл.', lat: 48.46, lon: 35.05 },
  { name: 'Черкаська обл.', lat: 49.44, lon: 32.06 },
];
