import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Image, ImageSourcePropType, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, useWindowDimensions, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import StudentCard from '../components/StudentCard';
import { CardData, DEFAULT_CARD } from '../storage/cardStorage';
import { card as cardColors, colors } from '../theme';
import { normalizeHex } from '../utils/color';

const DEFAULT_LOGO = require('../../assets/logo-default.png');

const MAX_BYTES = 2_500_000;

type Props = { saved: CardData; onSave: (c: CardData) => Promise<void> };

async function pickImage(kind: 'logo' | 'photo' | 'qr'): Promise<string | null> {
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

const PRESETS = [
  '#0F3532', '#0B2A4A', '#1F2A44', '#3B1F4B', '#4A1D1D', '#1B1B1B',
  '#000000', '#334155', '#7A8794', '#FFFFFF', '#FFFDF8', '#E8F1FF',
  '#3FA796', '#2F80ED', '#7C3AED', '#E11D48', '#F97316', '#E9B44C',
];

function ColorField({ label, value, onChange, allowAuto }: { label: string; value: string; onChange: (v: string) => void; allowAuto?: boolean }) {
  const [text, setText] = useState(value);
  const [focused, setFocused] = useState(false);
  // Só sincroniza com o valor salvo quando o campo NÃO está em edição (senão apaga o que você digita).
  useEffect(() => { if (!focused) setText(value); }, [value, focused]);
  const empty = text.trim() === '';
  const valid = (allowAuto && empty) || normalizeHex(text) !== null;
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={s.label}>{label}</Text>
      <View style={s.swatchRow}>
        {allowAuto && (
          <Pressable onPress={() => { onChange(''); setText(''); }} style={[s.autoChip, value === '' && s.swatchOn]}>
            <Text style={s.autoText}>Auto</Text>
          </Pressable>
        )}
        {PRESETS.map((p) => (
          <Pressable key={p} onPress={() => { onChange(p); setText(p); }} style={[s.swatch, { backgroundColor: p }, value.toUpperCase() === p && s.swatchOn]} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 }}>
        <View style={[s.swatchBig, { backgroundColor: normalizeHex(value) ?? '#9AA5A8' }]} />
        <TextInput
          style={[s.input, { flex: 1 }, !valid && { borderColor: colors.danger }]}
          value={text}
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          maxLength={48}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChangeText={(t) => {
            setText(t);
            if (allowAuto && t.trim() === '') { onChange(''); return; }
            const n = normalizeHex(t);
            if (n) onChange(n);
          }}
          placeholder={allowAuto ? 'Automática' : '#RRGGBB'}
          placeholderTextColor={colors.muted}
        />
      </View>
      {valid ? (
        <Text style={s.colorHint}>Aceita #hex (3, 4, 6 ou 8 dígitos), rgb(), rgba(), hsl(), hsla() e nomes como red ou navy.</Text>
      ) : (
        <Text style={s.err}>Código inválido. Exemplos: #0F3532, #0F3, rgb(15, 53, 50), hsl(175 56% 14%), teal</Text>
      )}
    </View>
  );
}

function ImageRow({ title, source, dark, hasCustom, onPick, onRemove, pickLabel, removeLabel }: { title: string; source: ImageSourcePropType | null; dark?: boolean; hasCustom: boolean; onPick: () => void; onRemove: () => void; pickLabel: string; removeLabel: string }) {
  return (
    <View style={s.imgRow}>
      <View style={[s.thumb, dark && { backgroundColor: cardColors.bg }]}>
        {source ? <Image source={source} style={{ width: '100%', height: '100%' }} resizeMode="contain" /> : <Text style={{ color: colors.muted, fontSize: 11 }}>vazio</Text>}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={s.imgTitle}>{title}</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
          <Pressable style={s.btnSecondary} onPress={onPick}><Text style={s.btnSecondaryText}>{pickLabel}</Text></Pressable>
          {hasCustom && <Pressable style={s.btnGhost} onPress={onRemove}><Text style={s.btnGhostText}>{removeLabel}</Text></Pressable>}
        </View>
      </View>
    </View>
  );
}

export default function SettingsScreen({ saved, onSave }: Props) {
  const [draft, setDraft] = useState<CardData>(saved);
  const { width: winW } = useWindowDimensions();
  const [toast, setToast] = useState(false);
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => { setDraft(saved); }, [saved]);

  const set = <K extends keyof CardData>(k: K, v: CardData[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const invalid = !draft.name.trim();

  const pick = async (kind: 'logo' | 'photo' | 'qr') => {
    try {
      const uri = await pickImage(kind);
      if (uri) set(kind === 'logo' ? 'logoUri' : kind === 'photo' ? 'photoUri' : 'qrUri', uri);
    } catch (e: any) {
      Alert.alert('Imagem inválida', e?.message ?? 'Tente outra imagem.');
    }
  };

  const save = async () => {
    if (invalid) { Alert.alert('Campo obrigatório', 'Preencha o nome do aluno.'); return; }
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
        <StudentCard data={draft} width={Math.min(winW - 40, 560)} />
        {dirty && <Text style={s.dirty}>Alterações ainda não salvas</Text>}

        <Text style={s.sectionTitle}>Imagens</Text>
        <ImageRow title="Logotipo da faculdade (PNG)" dark source={draft.logoUri ? { uri: draft.logoUri } : DEFAULT_LOGO} hasCustom={!!draft.logoUri} pickLabel="Selecionar logotipo" removeLabel="Usar padrão" onPick={() => pick('logo')} onRemove={() => set('logoUri', null)} />
        <ImageRow title="Fotografia do aluno" source={draft.photoUri ? { uri: draft.photoUri } : null} hasCustom={!!draft.photoUri} pickLabel="Selecionar foto" removeLabel="Remover" onPick={() => pick('photo')} onRemove={() => set('photoUri', null)} />

        <View style={s.switchRow}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={s.imgTitle}>Mostrar foto do aluno</Text>
            <Text style={s.switchHint}>Desligada, o quadro da foto some do cartão. A foto escolhida continua guardada.</Text>
          </View>
          <Switch value={draft.showPhoto} onValueChange={(v) => set('showPhoto', v)} trackColor={{ true: colors.primary }} />
        </View>

        <ImageRow title="QR Code (imagem JPG ou PNG)" source={draft.qrUri ? { uri: draft.qrUri } : null} hasCustom={!!draft.qrUri} pickLabel="Selecionar QR Code" removeLabel="Remover" onPick={() => pick('qr')} onRemove={() => set('qrUri', null)} />

        <View style={s.switchRow}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={s.imgTitle}>Mostrar QR Code</Text>
            <Text style={s.switchHint}>Aparece com borda, logo abaixo da foto. O app não gera QR Code: ele só mostra a imagem que você escolher.</Text>
          </View>
          <Switch value={draft.showQr} onValueChange={(v) => set('showQr', v)} trackColor={{ true: colors.primary }} />
        </View>

        <Text style={s.sectionTitle}>Cores</Text>
        <ColorField label="Fundo da tela da carteirinha" value={draft.pageColor} onChange={(v) => set('pageColor', v)} />
        <ColorField label="Borda do cartão" value={draft.borderColor} onChange={(v) => set('borderColor', v)} />
        <ColorField label="Interior do cartão" value={draft.cardColor} onChange={(v) => set('cardColor', v)} />

        <Text style={s.sectionTitle}>Dados</Text>
        <Input label="Texto abaixo do logo (ex.: Centro Universitário ...)" value={draft.institutionLine} onChangeText={(t) => set('institutionLine', t)} maxLength={60} />
        <Input label="Título da carteirinha" value={draft.cardTitle} onChangeText={(t) => set('cardTitle', t)} maxLength={60} />
        <Input label="Nome completo do aluno" required value={draft.name} onChangeText={(t) => set('name', t)} />
        <Input label="Curso" value={draft.course} onChangeText={(t) => set('course', t)} />
        <Input label="Campus" value={draft.campus} onChangeText={(t) => set('campus', t)} />
        <Text style={s.label}>Rótulo do número do aluno</Text>
        <View style={s.segment}>
          {(['Matrícula', 'RU'] as const).map((opt) => (
            <Pressable key={opt} onPress={() => set('regLabel', opt)} style={[s.segBtn, draft.regLabel === opt && s.segBtnOn]}>
              <Text style={[s.segText, draft.regLabel === opt && s.segTextOn]}>{opt}</Text>
            </Pressable>
          ))}
        </View>
        <Input label={`${draft.regLabel} (fictício)`} value={draft.registration} onChangeText={(t) => set('registration', t)} maxLength={20} />
        <Input label="Documento (fictício)" value={draft.document} onChangeText={(t) => set('document', t)} maxLength={20} />
        <Input label="Validade" value={draft.validity} onChangeText={(t) => set('validity', t)} maxLength={10} />
        <View style={s.switchRow}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={s.imgTitle}>Data e hora atuais do celular</Text>
            <Text style={s.switchHint}>Ligado, a carteirinha mostra "Data:" com a data e a hora de agora, atualizando a cada segundo.</Text>
          </View>
          <Switch value={draft.autoDate} onValueChange={(v) => set('autoDate', v)} trackColor={{ true: colors.primary }} />
        </View>
        {!draft.autoDate && <Input label="Data (manual)" value={draft.issuedAt} onChangeText={(t) => set('issuedAt', t)} maxLength={30} />}

        <View style={s.switchRow}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={s.imgTitle}>Mostrar faixa inferior</Text>
            <Text style={s.switchHint}>Desligada, a faixa some e fica só um aviso pequeno no canto, que você também pode editar. Texto vazio volta ao padrão.</Text>
          </View>
          <Switch value={draft.showBanner} onValueChange={(v) => set('showBanner', v)} trackColor={{ true: colors.primary }} />
        </View>

        {draft.showBanner ? (
          <>
            <Input label="Texto da faixa" value={draft.bannerText} onChangeText={(t) => set('bannerText', t)} maxLength={120} />
            <ColorField label="Cor da faixa" value={draft.bannerColor} onChange={(v) => set('bannerColor', v)} />
            <ColorField label="Cor das letras da faixa" value={draft.bannerTextColor} onChange={(v) => set('bannerTextColor', v)} allowAuto />
          </>
        ) : (
          <>
            <Input label="Texto do aviso pequeno" value={draft.noticeText} onChangeText={(t) => set('noticeText', t)} maxLength={120} />
            <ColorField label="Cor do aviso pequeno" value={draft.noticeColor} onChange={(v) => set('noticeColor', v)} allowAuto />
          </>
        )}

        <Text style={s.note}>Use apenas dados fictícios.</Text>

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
  swatchRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 2 },
  swatch: { width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: colors.line },
  autoChip: { height: 30, paddingHorizontal: 10, borderRadius: 15, borderWidth: 1, borderColor: colors.line, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  autoText: { fontSize: 11, fontWeight: '700', color: colors.ink },
  colorHint: { color: colors.muted, fontSize: 11, marginTop: 4 },
  segment: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: colors.line, backgroundColor: '#fff', alignItems: 'center' },
  segBtnOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  segText: { fontWeight: '700', color: colors.ink },
  segTextOn: { color: '#fff' },
  swatchOn: { borderWidth: 3, borderColor: colors.primary },
  swatchBig: { width: 40, height: 40, borderRadius: 10, borderWidth: 1, borderColor: colors.line },
  switchRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: colors.line, padding: 12, marginBottom: 14 },
  switchHint: { color: colors.muted, fontSize: 12, marginTop: 2 },
  note: { color: colors.muted, fontSize: 12, marginBottom: 16 },
  btnPrimary: { backgroundColor: colors.primaryDark, borderRadius: 12, paddingVertical: 15, alignItems: 'center' },
  btnPrimaryText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  toast: { position: 'absolute', bottom: 24, alignSelf: 'center', backgroundColor: colors.ok, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20 },
  toastText: { color: '#fff', fontWeight: '700' },
});
