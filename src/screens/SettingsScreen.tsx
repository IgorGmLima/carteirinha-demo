import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import StudentCard from '../components/StudentCard';
import { CardData, DEFAULT_CARD } from '../storage/cardStorage';
import { colors } from '../theme';

const MAX_BYTES = 2_500_000;

type Props = { saved: CardData; onSave: (c: CardData) => Promise<void> };

async function pickImage(kind: 'logo' | 'photo'): Promise<string | null> {
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    base64: true,
    quality: kind === 'photo' ? 0.6 : 1,
    allowsEditing: kind === 'photo',
    aspect: kind === 'photo' ? [3, 4] : undefined,
  });
  if (res.canceled || !res.assets?.[0]) return null;
  const a = res.assets[0];
  if (!a.base64) throw new Error('Não foi possível ler a imagem.');
  if (kind === 'logo') {
    const isPng = a.mimeType === 'image/png' || /\.png$/i.test(a.fileName ?? a.uri);
    if (!isPng) throw new Error('Selecione um arquivo PNG (de preferência com fundo transparente).');
  }
  if (a.base64.length * 0.75 > MAX_BYTES) throw new Error('Imagem muito grande (máx. ~2,5 MB). Escolha uma menor.');
  const mime = kind === 'logo' ? 'image/png' : a.mimeType ?? 'image/jpeg';
  return `data:${mime};base64,${a.base64}`;
}

function Input(props: { label: string; value: string; onChangeText: (t: string) => void; keyboardType?: 'default' | 'numeric'; required?: boolean; maxLength?: number }) {
  const empty = props.required && !props.value.trim();
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.label}>{props.label}{props.required ? ' *' : ''}</Text>
      <TextInput
        style={[s.input, empty && { borderColor: colors.danger }]}
        value={props.value}
        onChangeText={props.onChangeText}
        keyboardType={props.keyboardType}
        maxLength={props.maxLength ?? 80}
        placeholderTextColor={colors.muted}
      />
      {empty && <Text style={s.err}>Campo obrigatório</Text>}
    </View>
  );
}

function ImageRow({ title, uri, round, onPick, onRemove, pickLabel }: { title: string; uri: string | null; round?: boolean; onPick: () => void; onRemove: () => void; pickLabel: string }) {
  return (
    <View style={s.imgRow}>
      <View style={[s.thumb, round && { borderRadius: 8 }]}>
        {uri ? <Image source={{ uri }} style={{ width: '100%', height: '100%' }} resizeMode="contain" /> : <Text style={{ color: colors.muted, fontSize: 11 }}>vazio</Text>}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={s.imgTitle}>{title}</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
          <Pressable style={s.btnSecondary} onPress={onPick}><Text style={s.btnSecondaryText}>{pickLabel}</Text></Pressable>
          {uri && <Pressable style={s.btnGhost} onPress={onRemove}><Text style={s.btnGhostText}>Remover</Text></Pressable>}
        </View>
      </View>
    </View>
  );
}

export default function SettingsScreen({ saved, onSave }: Props) {
  const [draft, setDraft] = useState<CardData>(saved);
  const [toast, setToast] = useState(false);
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => { setDraft(saved); }, [saved]);

  const set = <K extends keyof CardData>(k: K, v: CardData[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const invalid = !draft.name.trim() || !draft.institution.trim();

  const pick = async (kind: 'logo' | 'photo') => {
    try {
      const uri = await pickImage(kind);
      if (uri) set(kind === 'logo' ? 'logoUri' : 'photoUri', uri);
    } catch (e: any) {
      Alert.alert('Imagem inválida', e?.message ?? 'Tente outra imagem.');
    }
  };

  const save = async () => {
    if (invalid) { Alert.alert('Campos obrigatórios', 'Preencha o nome do aluno e da instituição.'); return; }
    try {
      await onSave(draft);
      setToast(true);
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.delay(1600),
        Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]).start(() => setToast(false));
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar. Se as imagens forem grandes, escolha arquivos menores.');
    }
  };

  const restore = () =>
    Alert.alert('Restaurar padrão', 'Isso substitui os campos e remove as imagens (só será salvo ao tocar em Salvar).', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Restaurar', style: 'destructive', onPress: () => setDraft({ ...DEFAULT_CARD, issuedAt: new Date().toLocaleDateString('pt-BR') }) },
    ]);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
        <Text style={s.h1}>Configurações</Text>
        <Text style={s.sectionTitle}>Pré-visualização</Text>
        <StudentCard data={draft} />
        {dirty && <Text style={s.dirty}>Alterações ainda não salvas</Text>}

        <Text style={s.sectionTitle}>Imagens</Text>
        <ImageRow title="Logotipo da instituição (PNG)" uri={draft.logoUri} pickLabel="Selecionar logotipo" onPick={() => pick('logo')} onRemove={() => set('logoUri', null)} />
        <ImageRow title="Fotografia do aluno" uri={draft.photoUri} round pickLabel="Selecionar foto" onPick={() => pick('photo')} onRemove={() => set('photoUri', null)} />

        <Text style={s.sectionTitle}>Dados</Text>
        <Input label="Instituição" required value={draft.institution} onChangeText={(t) => set('institution', t)} />
        <Input label="Nome completo do aluno" required value={draft.name} onChangeText={(t) => set('name', t)} />
        <Input label="Curso" value={draft.course} onChangeText={(t) => set('course', t)} />
        <Input label="Campus" value={draft.campus} onChangeText={(t) => set('campus', t)} />
        <Input label="Matrícula (fictícia)" value={draft.registration} onChangeText={(t) => set('registration', t)} maxLength={20} />
        <Input label="Documento (fictício)" value={draft.document} onChangeText={(t) => set('document', t)} maxLength={20} />
        <Input label="Validade" value={draft.validity} onChangeText={(t) => set('validity', t)} maxLength={10} />
        <Input label="Data de emissão" value={draft.issuedAt} onChangeText={(t) => set('issuedAt', t)} maxLength={10} />

        <Text style={s.note}>Use apenas dados fictícios. A carteirinha exibe sempre a faixa "Demonstrativo — sem validade oficial".</Text>

        <Pressable style={[s.btnPrimary, !dirty && { opacity: 0.55 }]} onPress={save}>
          <Text style={s.btnPrimaryText}>Salvar alterações</Text>
        </Pressable>
        <Pressable style={{ alignSelf: 'center', padding: 14 }} onPress={restore}>
          <Text style={{ color: colors.danger, fontWeight: '600' }}>Restaurar padrão</Text>
        </Pressable>
      </ScrollView>
      {toast && (
        <Animated.View style={[s.toast, { opacity }]} pointerEvents="none">
          <Text style={s.toastText}>✓ Alterações salvas</Text>
        </Animated.View>
      )}
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { padding: 20, paddingBottom: 60 },
  h1: { fontSize: 24, fontWeight: '800', color: colors.ink, marginBottom: 4 },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: colors.primary, letterSpacing: 1, textTransform: 'uppercase', marginTop: 22, marginBottom: 10 },
  dirty: { color: colors.accent, fontWeight: '700', marginTop: 8, textAlign: 'center' },
  label: { fontSize: 12, fontWeight: '700', color: colors.muted, marginBottom: 4 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: colors.line, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: colors.ink },
  err: { color: colors.danger, fontSize: 12, marginTop: 3 },
  imgRow: { flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: colors.line, padding: 10, marginBottom: 10 },
  thumb: { width: 64, height: 64, borderRadius: 8, backgroundColor: '#EFEBDD', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  imgTitle: { fontWeight: '700', color: colors.ink, fontSize: 13 },
  btnSecondary: { backgroundColor: colors.primary, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  btnSecondaryText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  btnGhost: { paddingHorizontal: 10, paddingVertical: 8 },
  btnGhostText: { color: colors.danger, fontWeight: '600', fontSize: 12 },
  note: { color: colors.muted, fontSize: 12, marginBottom: 16 },
  btnPrimary: { backgroundColor: colors.primaryDark, borderRadius: 12, paddingVertical: 15, alignItems: 'center' },
  btnPrimaryText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  toast: { position: 'absolute', bottom: 24, alignSelf: 'center', backgroundColor: colors.ok, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20 },
  toastText: { color: '#fff', fontWeight: '700' },
});
