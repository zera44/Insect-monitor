import React, { useEffect, useState } from 'react';
import { SafeAreaView, ScrollView, Text, View, TouchableOpacity, TextInput, Image, StyleSheet, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Field, PRESETS, loadFields, saveFields } from './src/fields';
import { MapPicker } from './src/MapPicker';

type Screen = 'home' | 'fields' | 'add' | 'field' | 'track' | 'trackField';

export default function App() {
  const [fields, setFields] = useState<Field[]>([]);
  const [screen, setScreen] = useState<Screen>('home');
  const [selected, setSelected] = useState<Field | null>(null);

  useEffect(() => { loadFields().then(setFields); }, []);
  const persist = (f: Field[]) => { setFields(f); saveFields(f); };

  return (
    <SafeAreaView style={s.root}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={s.pad}>
        {screen === 'home' && <Home fieldCount={fields.length} onFields={() => setScreen('fields')} onTrack={() => setScreen('track')} />}

        {screen === 'fields' && (
          <>
            <TouchableOpacity onPress={() => setScreen('home')}><Text style={s.link}>← Головна</Text></TouchableOpacity>
            <Text style={s.h1}>Мої поля</Text>
            <TouchableOpacity style={s.btn} onPress={() => setScreen('add')}><Text style={s.btnText}>+ Додати поле</Text></TouchableOpacity>
            {fields.length === 0 && <Text style={s.muted}>Полів ще немає. Додайте перше.</Text>}
            {fields.map((f) => (
              <TouchableOpacity key={f.id} style={s.card} onPress={() => { setSelected(f); setScreen('field'); }}>
                <Text style={s.cardTitle}>{f.name}</Text>
                <Text style={s.muted}>{f.lat.toFixed(3)}, {f.lon.toFixed(3)}</Text>
              </TouchableOpacity>
            ))}
          </>
        )}

        {screen === 'track' && (
          <>
            <TouchableOpacity onPress={() => setScreen('home')}><Text style={s.link}>← Головна</Text></TouchableOpacity>
            <Text style={s.h1}>Відстежити шкідників</Text>
            {fields.length === 0 ? (
              <>
                <Text style={s.muted}>Спочатку додайте поле в «Мої поля».</Text>
                <TouchableOpacity style={s.btn} onPress={() => setScreen('fields')}><Text style={s.btnText}>Перейти до «Мої поля»</Text></TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={s.muted}>Оберіть поле:</Text>
                {fields.map((f) => (
                  <TouchableOpacity key={f.id} style={[s.card, s.rowCard]} onPress={() => { setSelected(f); setScreen('trackField'); }}>
                    <View style={{ flex: 1 }}>
                      <Text style={s.cardTitle}>{f.name}</Text>
                      <Text style={s.muted}>{f.lat.toFixed(3)}, {f.lon.toFixed(3)}</Text>
                    </View>
                    <Text style={s.chevron}>›</Text>
                  </TouchableOpacity>
                ))}
              </>
            )}
          </>
        )}

        {screen === 'trackField' && selected && (
          <>
            <TouchableOpacity onPress={() => setScreen('track')}><Text style={s.link}>← Поля</Text></TouchableOpacity>
            <Text style={s.h1}>{selected.name}</Text>
            <Text style={s.muted}>Відстеження шкідників для цього поля буде тут.</Text>
          </>
        )}

        {screen === 'add' && (
          <AddField onCancel={() => setScreen('fields')} onSave={(f) => { persist([...fields, f]); setScreen('fields'); }} />
        )}

        {screen === 'field' && selected && (
          <FieldScreen field={selected} onBack={() => setScreen('fields')}
            onDelete={() => { persist(fields.filter((f) => f.id !== selected.id)); setSelected(null); setScreen('fields'); }} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Home({ fieldCount, onFields, onTrack }: { fieldCount: number; onFields: () => void; onTrack: () => void }) {
  return (
    <>
      <Text style={s.appTitle}>Insect Monitor</Text>
      <Text style={[s.muted, { marginBottom: 10 }]}>Прогноз розвитку шкідників для ваших полів</Text>
      <TouchableOpacity style={s.homeTile} onPress={onFields}>
        <Text style={s.homeIcon}>🌾</Text>
        <View style={{ flex: 1 }}>
          <Text style={s.cardTitle}>Мої поля</Text>
          <Text style={s.muted}>{fieldCount === 0 ? 'Ще не додано' : `Полів: ${fieldCount}`}</Text>
        </View>
        <Text style={s.chevron}>›</Text>
      </TouchableOpacity>
      <TouchableOpacity style={s.homeTile} onPress={onTrack}>
        <Text style={s.homeIcon}>🐛</Text>
        <View style={{ flex: 1 }}>
          <Text style={s.cardTitle}>Відстежити шкідників</Text>
          <Text style={s.muted}>Оберіть поле для прогнозу</Text>
        </View>
        <Text style={s.chevron}>›</Text>
      </TouchableOpacity>
    </>
  );
}

function AddField({ onSave, onCancel }: { onSave: (f: Field) => void; onCancel: () => void }) {
  const [name, setName] = useState('');
  const [lat, setLat] = useState('');
  const [lon, setLon] = useState('');
  const [mapOpen, setMapOpen] = useState(false);
  const { height } = useWindowDimensions();
  const la = parseFloat(lat.replace(',', '.')), lo = parseFloat(lon.replace(',', '.'));
  const ok = name.trim() && la >= 44 && la <= 53 && lo >= 22 && lo <= 41; // межі України
  if (mapOpen) {
    return (
      <View style={[s.fullMap, { height }]}>
        <MapPicker onCancel={() => setMapOpen(false)}
          onPick={(a, o) => { setLat(a.toFixed(5)); setLon(o.toFixed(5)); setMapOpen(false); }} />
      </View>
    );
  }
  return (
    <>
      <Text style={s.h1}>Нове поле</Text>
      <TextInput style={s.input} placeholder="Назва (напр. Поле біля села)" value={name} onChangeText={setName} />
      <TouchableOpacity style={s.btn} onPress={() => setMapOpen(true)}><Text style={s.btnText}>📍 Обрати на карті</Text></TouchableOpacity>
      {ok && <Text style={s.muted}>Обрано: {la.toFixed(5)}, {lo.toFixed(5)}</Text>}
      <Text style={s.label}>Або швидкий вибір області:</Text>
      <View style={s.row}>
        {PRESETS.map((p) => (
          <TouchableOpacity key={p.name} style={s.chip} onPress={() => { setLat(String(p.lat)); setLon(String(p.lon)); if (!name) setName(p.name); }}>
            <Text>{p.name}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={s.label}>Або точні координати:</Text>
      <TextInput style={s.input} placeholder="Широта (напр. 50.45)" keyboardType="numeric" value={lat} onChangeText={setLat} />
      <TextInput style={s.input} placeholder="Довгота (напр. 30.52)" keyboardType="numeric" value={lon} onChangeText={setLon} />
      <TouchableOpacity style={[s.btn, !ok && s.disabled]} disabled={!ok} onPress={() => onSave({ id: String(Date.now()), name: name.trim(), lat: la, lon: lo })}>
        <Text style={s.btnText}>Зберегти</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={onCancel}><Text style={s.link}>Скасувати</Text></TouchableOpacity>
    </>
  );
}

function FieldScreen({ field, onBack, onDelete }: { field: Field; onBack: () => void; onDelete: () => void }) {
  return (
    <>
      <TouchableOpacity onPress={onBack}><Text style={s.link}>← Мої поля</Text></TouchableOpacity>
      <Text style={s.h1}>{field.name}</Text>
      <View style={s.card}>
        <Text style={s.label}>Координати</Text>
        <Text>{field.lat.toFixed(5)}, {field.lon.toFixed(5)}</Text>
      </View>
      <FieldPreview lat={field.lat} lon={field.lon} />
      <TouchableOpacity onPress={onDelete}><Text style={[s.link, { color: '#c0392b', marginTop: 24 }]}>Видалити поле</Text></TouchableOpacity>
    </>
  );
}

/** Невеликий супутниковий знімок навколо точки поля (один тайл Esri, без ключів). */
function FieldPreview({ lat, lon }: { lat: number; lon: number }) {
  const z = 16, n = 2 ** z, r = (lat * Math.PI) / 180;
  const fx = ((lon + 180) / 360) * n, fy = ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n;
  const tx = Math.floor(fx), ty = Math.floor(fy);
  return (
    <View style={s.preview}>
      <Image style={s.previewImg} source={{ uri: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${ty}/${tx}` }} />
      <Text style={[s.previewPin, { left: `${(fx - tx) * 100}%`, top: `${(fy - ty) * 100}%` }]}>📍</Text>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f6f7f4' },
  fullMap: { marginHorizontal: -16, marginTop: -40, marginBottom: -16 },
  pad: { padding: 16, paddingTop: 40, gap: 10 },
  h1: { fontSize: 24, fontWeight: '700' },
  appTitle: { fontSize: 28, fontWeight: '800', color: '#2e7d32' },
  homeTile: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#fff', padding: 18, borderRadius: 14, marginTop: 6 },
  homeIcon: { fontSize: 32 },
  chevron: { fontSize: 28, color: '#999' },
  rowCard: { flexDirection: 'row', alignItems: 'center' },
  muted: { color: '#666' },
  label: { fontWeight: '600', marginTop: 6 },
  card: { backgroundColor: '#fff', padding: 14, borderRadius: 10, gap: 2 },
  cardTitle: { fontSize: 17, fontWeight: '600' },
  btn: { backgroundColor: '#2e7d32', padding: 14, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '600' },
  disabled: { opacity: 0.4 },
  link: { color: '#2e7d32', padding: 6 },
  input: { backgroundColor: '#fff', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#ddd' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: '#fff', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1, borderColor: '#ddd' },
  preview: { width: '100%', aspectRatio: 1, borderRadius: 10, overflow: 'hidden', backgroundColor: '#ddd' },
  previewImg: { width: '100%', height: '100%' },
  previewPin: { position: 'absolute', fontSize: 28, marginLeft: -14, marginTop: -34 },
});
