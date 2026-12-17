import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import StudentCard from '../components/StudentCard';
import { CardData } from '../storage/cardStorage';
import { colors } from '../theme';

export default function CardScreen({ data }: { data: CardData }) {
  return (
    <ScrollView contentContainerStyle={s.container}>
      <Text style={s.h1}>Minha carteirinha</Text>
      <Text style={s.sub}>Modelo fictício para estudo</Text>
      <View style={s.cardWrap}>
        <StudentCard data={data} />
      </View>
      <Text style={s.hint}>Edite os dados na aba Configurações.</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { padding: 20, paddingTop: 24 },
  h1: { fontSize: 24, fontWeight: '800', color: colors.ink },
  sub: { fontSize: 13, color: colors.muted, marginBottom: 20 },
  cardWrap: { width: '100%' },
  hint: { marginTop: 20, textAlign: 'center', color: colors.muted, fontSize: 13 },
});
