import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import MapView, { Marker, MapPressEvent, Region } from 'react-native-maps';
import * as Location from 'expo-location';

const UKRAINE: Region = { latitude: 49.0, longitude: 31.5, latitudeDelta: 10, longitudeDelta: 10 };

type Props = { onPick: (lat: number, lon: number) => void; onCancel: () => void };

export function MapPicker({ onPick, onCancel }: Props) {
  const map = useRef<MapView>(null);
  const [point, setPoint] = useState<{ latitude: number; longitude: number } | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'denied'>('loading');
  const [hybrid, setHybrid] = useState(true);

  const locate = async () => {
    setStatus('loading');
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== 'granted') { setStatus('denied'); return; }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const c = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
      setPoint(c);
      setStatus('ready');
      map.current?.animateToRegion({ ...c, latitudeDelta: 0.02, longitudeDelta: 0.02 }, 600);
    } catch {
      setStatus('denied');
    }
  };
  useEffect(() => { locate(); }, []);

  const onPress = (e: MapPressEvent) => setPoint(e.nativeEvent.coordinate);

  return (
    <View style={s.wrap}>
      <MapView ref={map} style={s.map} initialRegion={UKRAINE} mapType={hybrid ? 'hybrid' : 'standard'}
        showsUserLocation onPress={onPress}>
        {point && <Marker coordinate={point} draggable onDragEnd={(e) => setPoint(e.nativeEvent.coordinate)} />}
      </MapView>

      <View style={s.top}>
        {status === 'loading' && <View style={s.badge}><ActivityIndicator size="small" /><Text> Визначаю місцезнаходження…</Text></View>}
        {status === 'denied' && (
          <View style={s.badge}><Text>Немає доступу до геолокації. Позначте поле на карті вручну.</Text></View>
        )}
        {status === 'ready' && <View style={s.badge}><Text>Торкніться карти або перетягніть маркер у центр поля.</Text></View>}
      </View>

      <View style={s.side}>
        <TouchableOpacity style={s.round} onPress={locate}><Text>📍</Text></TouchableOpacity>
        <TouchableOpacity style={s.round} onPress={() => setHybrid((v) => !v)}><Text>{hybrid ? '🗺' : '🛰'}</Text></TouchableOpacity>
      </View>

      <View style={s.bottom}>
        {point && <Text style={s.coords}>{point.latitude.toFixed(5)}, {point.longitude.toFixed(5)}</Text>}
        <TouchableOpacity style={[s.btn, !point && s.disabled]} disabled={!point} onPress={() => point && onPick(point.latitude, point.longitude)}>
          <Text style={s.btnText}>Обрати цю точку</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onCancel}><Text style={s.cancel}>Скасувати</Text></TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#000' },
  map: { flex: 1 },
  top: { position: 'absolute', top: 48, left: 12, right: 12 },
  badge: { backgroundColor: '#fffe', padding: 10, borderRadius: 10, flexDirection: 'row', alignItems: 'center' },
  side: { position: 'absolute', right: 12, top: 110, gap: 10 },
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', elevation: 3 },
  bottom: { position: 'absolute', left: 12, right: 12, bottom: 28, gap: 8, alignItems: 'center' },
  coords: { backgroundColor: '#fffe', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  btn: { backgroundColor: '#2e7d32', padding: 14, borderRadius: 10, alignSelf: 'stretch', alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '600' },
  disabled: { opacity: 0.4 },
  cancel: { color: '#fff', padding: 6, fontWeight: '600' },
});
