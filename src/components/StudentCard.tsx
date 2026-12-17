import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { CardData } from '../storage/cardStorage';
import { colors } from '../theme';

const dash = (v: string) => (v && v.trim() ? v : '—');

function Field({ label, value, flex }: { label: string; value: string; flex?: number }) {
  return (
    <View style={{ flex, marginBottom: 8 }}>
      <Text style={s.label}>{label}</Text>
      <Text style={s.value} numberOfLines={2}>{dash(value)}</Text>
    </View>
  );
}

// Proporção ~ cartão ID-1 (85,6 x 54 mm) em modo paisagem.
export default function StudentCard({ data }: { data: CardData }) {
  return (
    <View style={s.card}>
      <View style={s.header}>
        <View style={s.logoBox}>
          {data.logoUri ? (
            <Image source={{ uri: data.logoUri }} style={s.logo} resizeMode="contain" />
          ) : (
            <Text style={s.logoPlaceholder}>LOGO</Text>
          )}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.inst} numberOfLines={2}>{dash(data.institution)}</Text>
          <Text style={s.title}>CARTEIRA ESTUDANTIL</Text>
        </View>
      </View>

      <View style={s.body}>
        <View style={s.photoBox}>
          {data.photoUri ? (
            <Image source={{ uri: data.photoUri }} style={s.photo} resizeMode="cover" />
          ) : (
            <Text style={s.photoPlaceholder}>FOTO</Text>
          )}
        </View>
        <View style={{ flex: 1 }}>
          <Field label="ALUNO" value={data.name} />
          <Field label="CURSO" value={data.course} />
          <Field label="CAMPUS" value={data.campus} />
          <View style={{ flexDirection: 'row' }}>
            <Field flex={1} label="MATRÍCULA" value={data.registration} />
            <Field flex={1} label="DOCUMENTO" value={data.document} />
          </View>
          <View style={{ flexDirection: 'row' }}>
            <Field flex={1} label="VALIDADE" value={data.validity} />
            <Field flex={1} label="EMISSÃO" value={data.issuedAt} />
          </View>
        </View>
      </View>

      <View style={s.banner}>
        <Text style={s.bannerText}>DEMONSTRATIVO — SEM VALIDADE OFICIAL</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    width: '100%', aspectRatio: 1.45, backgroundColor: colors.card, borderRadius: 18,
    borderWidth: 1, borderColor: colors.line, overflow: 'hidden',
    shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 5,
  },
  header: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.primary, paddingHorizontal: 12, paddingVertical: 8, gap: 10 },
  logoBox: { width: 52, height: 40, alignItems: 'center', justifyContent: 'center' },
  logo: { width: '100%', height: '100%' },
  logoPlaceholder: { color: 'rgba(255,255,255,0.6)', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  inst: { color: '#fff', fontSize: 14, fontWeight: '800' },
  title: { color: colors.accent, fontSize: 9, fontWeight: '700', letterSpacing: 1.5, marginTop: 1 },
  body: { flex: 1, flexDirection: 'row', padding: 12, gap: 12 },
  photoBox: { width: 72, height: 92, borderRadius: 8, backgroundColor: '#E8E3D5', borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  photo: { width: '100%', height: '100%' },
  photoPlaceholder: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  label: { fontSize: 8, fontWeight: '700', color: colors.muted, letterSpacing: 0.8 },
  value: { fontSize: 12, fontWeight: '600', color: colors.ink },
  banner: { backgroundColor: colors.accent, paddingVertical: 4, alignItems: 'center' },
  bannerText: { fontSize: 9, fontWeight: '800', color: colors.ink, letterSpacing: 1 },
});
