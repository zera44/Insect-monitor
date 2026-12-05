// Веб-версія вибору точки (react-native-maps у браузері не працює):
// мозаїка супутникових тайлів Esri з тим самим інтерфейсом, що й на телефоні.
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Image, Pressable, StyleSheet, useWindowDimensions } from 'react-native';

type Props = { onPick: (lat: number, lon: number) => void; onCancel: () => void };
const Z = 16, T = 256;
const toTile = (lat: number, lon: number) => {
  const n = 2 ** Z, r = (lat * Math.PI) / 180;
  return { x: ((lon + 180) / 360) * n, y: ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n };
};
const fromTile = (x: number, y: number) => {
  const n = 2 ** Z;
  return { lat: (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n))) * 180) / Math.PI, lon: (x / n) * 360 - 180 };
};

export function MapPicker({ onPick, onCancel }: Props) {
  const { width, height } = useWindowDimensions();
  const [center, setCenter] = useState({ lat: 49.0, lon: 31.5 });
  const [point, setPoint] = useState<{ lat: number; lon: number } | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'denied'>('loading');

  const locate = () => {
    setStatus('loading');
    navigator.geolocation?.getCurrentPosition(
      (p) => { const c = { lat: p.coords.latitude, lon: p.coords.longitude }; setCenter(c); setPoint(c); setStatus('ready'); },
      () => setStatus('denied'),
    );
  };
  useEffect(locate, []);

  const c = toTile(center.lat, center.lon);
  const ox = width / 2 - c.x * T, oy = height / 2 - c.y * T; // піксельне зміщення світу
  const tiles = [];
  for (let tx = Math.floor(-ox / T); tx <= Math.floor((width - ox) / T); tx++)
    for (let ty = Math.floor(-oy / T); ty <= Math.floor((height - oy) / T); ty++)
      tiles.push(
        <Image key={`${tx}-${ty}`} source={{ uri: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${Z}/${ty}/${tx}` }}
          style={{ position: 'absolute', left: ox + tx * T, top: oy + ty * T, width: T, height: T }} />,
      );
  const pp = point && toTile(point.lat, point.lon);

  return (
    <View style={s.wrap}>
      <Pressable style={StyleSheet.absoluteFill} onPress={(e: any) => {
        const { locationX, locationY } = e.nativeEvent;
        setPoint(fromTile((locationX - ox) / T, (locationY - oy) / T));
      }}>
        {tiles}
        {pp && <Text style={[s.pin, { left: ox + pp.x * T - 14, top: oy + pp.y * T - 34 }]}>📍</Text>}
      </Pressable>
      <View style={s.top} pointerEvents="none">
        <View style={s.badge}><Text>
          {status === 'loading' ? 'Визначаю місцезнаходження…' : status === 'denied' ? 'Немає доступу до геолокації. Позначте поле вручну.' : 'Торкніться карти або перетягніть маркер у центр поля.'}
        </Text></View>
      </View>
      <View style={s.side}>
        <TouchableOpacity style={s.round} onPress={locate}><Text>📍</Text></TouchableOpacity>
        <TouchableOpacity style={s.round}><Text>🗺</Text></TouchableOpacity>
      </View>
      <View style={s.bottom}>
        {point && <Text style={s.coords}>{point.lat.toFixed(5)}, {point.lon.toFixed(5)}</Text>}
        <TouchableOpacity style={[s.btn, !point && s.disabled]} disabled={!point} onPress={() => point && onPick(point.lat, point.lon)}>
          <Text style={s.btnText}>Обрати цю точку</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onCancel}><Text style={s.cancel}>Скасувати</Text></TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#000', overflow: 'hidden' },
  pin: { position: 'absolute', fontSize: 28 },
  top: { position: 'absolute', top: 48, left: 12, right: 12 },
  badge: { backgroundColor: '#fffe', padding: 10, borderRadius: 10 },
  side: { position: 'absolute', right: 12, top: 110, gap: 10 },
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  bottom: { position: 'absolute', left: 12, right: 12, bottom: 28, gap: 8, alignItems: 'center' },
  coords: { backgroundColor: '#fffe', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  btn: { backgroundColor: '#2e7d32', padding: 14, borderRadius: 10, alignSelf: 'stretch', alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '600' },
  disabled: { opacity: 0.4 },
  cancel: { color: '#fff', padding: 6, fontWeight: '600' },
});
