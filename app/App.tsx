import React, { useEffect, useState, useCallback } from 'react';
import { SafeAreaView, ScrollView, Text, View, TouchableOpacity, TextInput, ActivityIndicator, StyleSheet, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Field, PRESETS, loadFields, saveFields } from './src/fields';
import { PESTS, Pest, seasonStart } from './src/pests';
import { accumulate, summarize, SeriesPoint } from './src/gdd';
import { loadWeather } from './src/weather';
import { Chart } from './src/Chart';
import { MapPicker } from './src/MapPicker';

export default function App() {
  const [fields, setFields] = useState<Field[]>([]);
  const [selected, setSelected] = useState<Field | null>(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => { loadFields().then(setFields); }, []);
  const persist = (f: Field[]) => { setFields(f); saveFields(f); };

  return (
    <SafeAreaView style={s.root}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={s.pad}>
        {selected ? (
          <FieldScreen field={selected} onBack={() => setSelected(null)}
            onDelete={() => { persist(fields.filter((f) => f.id !== selected.id)); setSelected(null); }} />
        ) : adding ? (
          <AddField onCancel={() => setAdding(false)} onSave={(f) => { persist([...fields, f]); setAdding(false); }} />
        ) : (
          <>
            <Text style={s.h1}>Мої поля</Text>
            {fields.length === 0 && <Text style={s.muted}>Полів ще немає. Додайте перше.</Text>}
            {fields.map((f) => (
              <TouchableOpacity key={f.id} style={s.card} onPress={() => setSelected(f)}>
                <Text style={s.cardTitle}>{f.name}</Text>
                <Text style={s.muted}>{f.lat.toFixed(3)}, {f.lon.toFixed(3)}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={s.btn} onPress={() => setAdding(true)}><Text style={s.btnText}>+ Додати поле</Text></TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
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
  const [pest, setPest] = useState<Pest>(PESTS[0]);
  const [series, setSeries] = useState<SeriesPoint[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    setSeries(null); setErr(null);
    try {
      const start = seasonStart(pest);
      const days = await loadWeather(field.lat, field.lon, start);
      setSeries(accumulate(days, pest.baseTemp, start));
    } catch (e: any) { setErr(e.message ?? 'Не вдалося отримати погоду'); }
  }, [field, pest]);
  useEffect(() => { load(); }, [load]);

  const sum = series ? summarize(series, pest.target) : null;
  return (
    <>
      <TouchableOpacity onPress={onBack}><Text style={s.link}>← Назад</Text></TouchableOpacity>
      <Text style={s.h1}>{field.name}</Text>
      <View style={s.row}>
        {PESTS.map((p) => (
          <TouchableOpacity key={p.id} style={[s.chip, p.id === pest.id && s.chipOn]} onPress={() => setPest(p)}>
            <Text style={p.id === pest.id ? s.chipOnText : undefined}>{p.name}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {!pest.verified && <Text style={s.warn}>Параметри шкідника орієнтовні, ще не перевірені агрономом.</Text>}
      <Text style={s.muted}>{pest.event}: поріг {pest.baseTemp}°C, потрібно {pest.target}°C·діб, рахуємо з {seasonStart(pest)}</Text>
      {!series && !err && <ActivityIndicator style={{ marginVertical: 24 }} />}
      {err && <><Text style={s.err}>{err}</Text><TouchableOpacity style={s.btn} onPress={load}><Text style={s.btnText}>Повторити</Text></TouchableOpacity></>}
      {sum && series && (
        <>
          <View style={s.stats}>
            <Stat label="Накопичено (факт)" value={`${sum.accumulatedFact.toFixed(0)}°`} />
            <Stat label="Залишилось" value={`${sum.remaining.toFixed(0)}°`} />
            <Stat label="Орієнтовна дата" value={sum.reachedByFact ? 'вже досягнуто' : sum.reachDate ? sum.reachDate.slice(5) : 'за межами прогнозу'} />
          </View>
          <Chart series={series} target={pest.target} />
          <Text style={s.muted}>Зелена лінія: факт. Пунктир: прогноз погоди на 16 днів.</Text>
          {!sum.reachDate && !sum.reachedByFact && (
            <Text style={s.muted}>На кінець прогнозу ({series[series.length - 1].date.slice(5)}) буде лише ~{sum.accumulatedForecast.toFixed(0)}° з {pest.target} потрібних. Дата з'явиться, коли ціль потрапить у межі прогнозу.</Text>
          )}
        </>
      )}
      <TouchableOpacity onPress={onDelete}><Text style={[s.link, { color: '#c0392b', marginTop: 24 }]}>Видалити поле</Text></TouchableOpacity>
    </>
  );
}

const Stat = ({ label, value }: { label: string; value: string }) => (
  <View style={s.stat}><Text style={s.statVal}>{value}</Text><Text style={s.statLabel}>{label}</Text></View>
);

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f6f7f4' },
  fullMap: { marginHorizontal: -16, marginTop: -40, marginBottom: -16 },
  pad: { padding: 16, paddingTop: 40, gap: 10 },
  h1: { fontSize: 24, fontWeight: '700' },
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
  chipOn: { backgroundColor: '#2e7d32', borderColor: '#2e7d32' },
  chipOnText: { color: '#fff' },
  warn: { color: '#b9770e', backgroundColor: '#fdf2e0', padding: 8, borderRadius: 6 },
  err: { color: '#c0392b' },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, backgroundColor: '#fff', padding: 10, borderRadius: 10 },
  statVal: { fontSize: 18, fontWeight: '700' },
  statLabel: { fontSize: 11, color: '#666' },
});
