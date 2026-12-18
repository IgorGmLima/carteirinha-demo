import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions } from 'react-native';
import StudentCard from '../components/StudentCard';
import { CardData } from '../storage/cardStorage';
import { colors } from '../theme';

export default function HomeScreen({ data, onOpen }: { data: CardData; onOpen: () => void }) {
  const { width } = useWindowDimensions();
  return (
    <ScrollView contentContainerStyle={s.container}>
      <Text style={s.h1}>Carteira estudantil</Text>
      <Text style={s.sub}>Toque no cartão para abrir em tela cheia</Text>
      <Pressable onPress={onOpen} style={{ alignSelf: 'center' }}>
        <StudentCard data={data} width={Math.min(width - 40, 560)} />
      </Pressable>
      <Pressable style={s.btn} onPress={onOpen}>
        <Text style={s.btnText}>Abrir carteira estudantil</Text>
      </Pressable>
      <Text style={s.hint}>Para mudar dados, imagens e cores, use a aba Configurações.</Text>
      <Text style={s.version}>Versão 1.4 · tela cheia</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { padding: 20, paddingTop: 24 },
  h1: { fontSize: 24, fontWeight: '800', color: colors.ink },
  sub: { fontSize: 13, color: colors.muted, marginBottom: 20 },
  btn: { marginTop: 22, backgroundColor: colors.primaryDark, borderRadius: 12, paddingVertical: 15, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  version: { marginTop: 28, textAlign: 'center', color: colors.muted, fontSize: 11, opacity: 0.8 },
  hint: { marginTop: 18, textAlign: 'center', color: colors.muted, fontSize: 13 },
});
