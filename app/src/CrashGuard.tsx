// Діагностика падінь: замість мовчазного вильоту показує текст помилки JavaScript,
// щоб його можна було сфотографувати. Нативні падіння (Java/Kotlin) сюди не потрапляють.
import React from 'react';
import { ScrollView, Text, View, StyleSheet, Platform } from 'react-native';

export function errorText(e: unknown): string {
  if (e instanceof Error) return `${e.name}: ${e.message}\n\n${e.stack ?? ''}`;
  return String(e);
}

export function CrashScreen({ error, where }: { error: string; where: string }) {
  return (
    <View style={s.root}>
      <Text style={s.h1}>Помилка застосунку</Text>
      <Text style={s.p}>Зробіть знімок екрана і надішліть розробнику.</Text>
      <Text style={s.meta}>Де: {where} · Android {String(Platform.Version)}</Text>
      <ScrollView style={s.box}><Text selectable style={s.code}>{error}</Text></ScrollView>
    </View>
  );
}

type State = { error: string | null };
export class CrashBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { error: null };
  static getDerivedStateFromError(e: unknown): State { return { error: errorText(e) }; }
  render() {
    return this.state.error ? <CrashScreen error={this.state.error} where="відображення екрана" /> : this.props.children;
  }
}

const s = StyleSheet.create({
  root: { flex: 1, padding: 20, paddingTop: 60, backgroundColor: '#fff5f5', gap: 8 },
  h1: { fontSize: 22, fontWeight: '700', color: '#c0392b' },
  p: { color: '#333' },
  meta: { color: '#666', fontSize: 12 },
  box: { flex: 1, backgroundColor: '#fff', borderRadius: 8, padding: 10, borderWidth: 1, borderColor: '#eee' },
  code: { fontFamily: Platform.OS === 'android' ? 'monospace' : 'Courier', fontSize: 11, color: '#222' },
});
