import React, { useEffect, useState } from 'react';
import { ActivityIndicator, BackHandler, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as ScreenOrientation from 'expo-screen-orientation';
import * as NavigationBar from 'expo-navigation-bar';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from './src/screens/HomeScreen';
import CardScreen from './src/screens/CardScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { CardData, DEFAULT_CARD, loadCard, saveCard } from './src/storage/cardStorage';
import { card as cardColors, colors } from './src/theme';
import { isLight, normalizeHex } from './src/utils/color';

type Tab = 'card' | 'settings';

// Tela cheia da carteirinha. Se o sistema não virar a tela para horizontal,
// o próprio app gira o conteúdo 90° (vire o celular de lado para ler).
function Viewer({ data, page, onBack }: { data: CardData; page: string; onBack: () => void }) {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [late, setLate] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setLate(true), 1200);
    return () => clearTimeout(t);
  }, []);
  const rotate = late && H > W;

  if (!rotate) {
    return (
      <View style={{ flex: 1, backgroundColor: page }}>
        <CardScreen data={data} onBack={onBack} inset={insets} />
      </View>
    );
  }
  return (
    <View style={{ flex: 1, backgroundColor: page }}>
      <View style={{ position: 'absolute', width: H, height: W, left: (W - H) / 2, top: (H - W) / 2, transform: [{ rotate: '90deg' }], backgroundColor: page }}>
        <CardScreen data={data} onBack={onBack} inset={{ top: 0, bottom: 0, left: insets.bottom, right: insets.top }} />
      </View>
    </View>
  );
}

export default function App() {
  const [tab, setTab] = useState<Tab>('card');
  const [viewer, setViewer] = useState(false); // carteirinha em tela cheia
  const [card, setCard] = useState<CardData>(DEFAULT_CARD);
  const [ready, setReady] = useState(false);

  useEffect(() => { loadCard().then((c) => { setCard(c); setReady(true); }); }, []);

  // Tela cheia da carteirinha em paisagem; o resto do app em retrato.
  useEffect(() => {
    const O = ScreenOrientation.OrientationLock;
    (async () => {
      try {
        await ScreenOrientation.lockAsync(viewer ? O.LANDSCAPE : O.PORTRAIT_UP);
      } catch {
        if (viewer) { try { await ScreenOrientation.lockAsync(O.LANDSCAPE_LEFT); } catch {} }
      }
    })();
  }, [viewer]);

  // Na tela cheia, esconde a barra de navegação do Android (a de status é escondida no StatusBar).
  useEffect(() => {
    NavigationBar.setVisibilityAsync(viewer ? 'hidden' : 'visible').catch(() => {});
  }, [viewer]);

  // Botão voltar do Android fecha a tela cheia.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (viewer) { setViewer(false); return true; }
      return false;
    });
    return () => sub.remove();
  }, [viewer]);

  const onSave = async (c: CardData) => { await saveCard(c); setCard(c); };

  if (!ready) return <View style={s.center}><ActivityIndicator color={colors.primary} size="large" /></View>;

  const page = normalizeHex(card.pageColor) ?? cardColors.screenBg;

  if (viewer) {
    return (
      <SafeAreaProvider>
        <StatusBar hidden style={isLight(page) ? 'dark' : 'light'} />
        <Viewer data={card} page={page} onBack={() => setViewer(false)} />
      </SafeAreaProvider>
    );
  }

  const tabs: { key: Tab; label: string; icon: keyof typeof Ionicons.glyphMap; iconOff: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'card', label: 'Carteirinha', icon: 'card', iconOff: 'card-outline' },
    { key: 'settings', label: 'Configurações', icon: 'settings', iconOff: 'settings-outline' },
  ];

  const press = (k: Tab) => {
    setTab(k);
    if (k === 'card') setViewer(true); // tocar em Carteirinha abre a tela cheia
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.root} edges={['top', 'bottom', 'left', 'right']}>
        <StatusBar style="dark" hidden={false} />
        <View style={{ flex: 1 }}>
          {tab === 'card' ? <HomeScreen data={card} onOpen={() => setViewer(true)} /> : <SettingsScreen saved={card} onSave={onSave} />}
        </View>
        <View style={s.tabBar}>
          {tabs.map((t) => {
            const active = tab === t.key;
            return (
              <Pressable key={t.key} style={s.tab} onPress={() => press(t.key)}>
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
