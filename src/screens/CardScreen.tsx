import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StudentCard, { CARD_RATIO } from '../components/StudentCard';
import { CardData } from '../storage/cardStorage';
import { card } from '../theme';
import { isLight, normalizeHex } from '../utils/color';

// Tela cheia, na horizontal, sem barra de abas.
type Inset = { top: number; bottom: number; left: number; right: number };

export default function CardScreen({ data, onBack, inset }: { data: CardData; onBack: () => void; inset: Inset }) {
  const [box, setBox] = useState({ w: 0, h: 0 });
  const page = normalizeHex(data.pageColor) ?? card.screenBg;
  const light = isLight(page);
  const ink = light ? '#10201F' : '#FFFFFF';
  const pad = 14;
  const availW = box.w - inset.left - inset.right - 2 * pad;
  const availH = box.h - inset.bottom - 2 * pad;
  const width = box.w > 0 ? Math.max(0, Math.min(availW, availH * CARD_RATIO)) : 0;

  return (
    <View style={{ flex: 1, backgroundColor: page }}>
      <View style={[s.header, { height: 48 + inset.top, paddingTop: inset.top, paddingLeft: 14 + inset.left, paddingRight: 14 + inset.right, backgroundColor: light ? 'rgba(0,0,0,0.05)' : 'rgba(0,0,0,0.22)', borderBottomColor: light ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.14)' }]}>
        <Pressable onPress={onBack} hitSlop={14} style={s.back} accessibilityLabel="Voltar">
          <Ionicons name="arrow-back" size={24} color={ink} />
        </Pressable>
        <Text style={[s.title, { color: ink }]}>Carteira estudantil</Text>
      </View>
      <View style={[s.stage, { paddingLeft: inset.left, paddingRight: inset.right, paddingBottom: inset.bottom }]} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        {width > 0 && <StudentCard data={data} width={width} />}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1 },
  back: { paddingRight: 14 },
  title: { fontSize: 18, fontWeight: '700' },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
