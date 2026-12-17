import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import CardScreen from './src/screens/CardScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { CardData, DEFAULT_CARD, loadCard, saveCard } from './src/storage/cardStorage';
import { colors } from './src/theme';

type Tab = 'card' | 'settings';

export default function App() {
  const [tab, setTab] = useState<Tab>('card');
  const [card, setCard] = useState<CardData>(DEFAULT_CARD);
  const [ready, setReady] = useState(false);

  useEffect(() => { loadCard().then((c) => { setCard(c); setReady(true); }); }, []);

  const onSave = async (c: CardData) => { await saveCard(c); setCard(c); };

  if (!ready) return <View style={s.center}><ActivityIndicator color={colors.primary} size="large" /></View>;

  const tabs: { key: Tab; label: string; icon: keyof typeof Ionicons.glyphMap; iconOff: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'card', label: 'Carteirinha', icon: 'card', iconOff: 'card-outline' },
    { key: 'settings', label: 'Configurações', icon: 'settings', iconOff: 'settings-outline' },
  ];

  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.root} edges={['top', 'bottom']}>
        <StatusBar style="dark" />
        <View style={{ flex: 1 }}>
          {tab === 'card' ? <CardScreen data={card} /> : <SettingsScreen saved={card} onSave={onSave} />}
        </View>
        <View style={s.tabBar}>
          {tabs.map((t) => {
            const active = tab === t.key;
            return (
              <Pressable key={t.key} style={s.tab} onPress={() => setTab(t.key)}>
                <Ionicons name={active ? t.icon : t.iconOff} size={24} color={active ? colors.primary : colors.muted} />
                <Text style={[s.tabLabel, active && { color: colors.primary }]}>{t.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  tabBar: { flexDirection: 'row', backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: colors.line },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 8, gap: 2 },
  tabLabel: { fontSize: 11, fontWeight: '700', color: colors.muted },
});
