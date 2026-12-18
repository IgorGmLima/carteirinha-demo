import React from 'react';
import { Image, Text, View } from 'react-native';
import { CardData } from '../storage/cardStorage';
import { card as c } from '../theme';
import { isLight, normalizeHex } from '../utils/color';

export const CARD_RATIO = 2.2; // largura / altura
const DEFAULT_LOGO = require('../../assets/logo-default.png');
const LOGO_RATIO = 1132 / 179;

const DEFAULT_BANNER = 'DEMONSTRATIVO — SEM VALIDADE OFICIAL';
const DEFAULT_NOTICE = 'Documento fictício · projeto acadêmico';
const dash = (v: string) => (v && v.trim() ? v : '—');

// Desenhada para 640 de largura; tudo escala com `width`.
export default function StudentCard({ data, width }: { data: CardData; width: number }) {
  const k = width / 640;
  const rows: [string, string][] = [
    ['Aluno', data.name],
    ['Curso', data.course],
    ['Campus', data.campus],
    ['Matrícula', data.registration],
    ['Documento', data.document],
    ['Validade', data.validity],
    ['Emissão', data.issuedAt],
  ];
  const logoH = 40 * k;
  const bg = normalizeHex(data.cardColor) ?? c.bg;
  const border = normalizeHex(data.borderColor) ?? c.border;
  const light = isLight(bg);
  const strong = light ? '#10201F' : '#FFFFFF';
  const soft = light ? '#3A4A48' : c.text;
  const bannerBg = normalizeHex(data.bannerColor) ?? c.gold;
  const bannerInk = normalizeHex(data.bannerTextColor) ?? (isLight(bannerBg) ? '#1b2a28' : '#FFFFFF');
  const noticeInk = normalizeHex(data.noticeColor) ?? (light ? 'rgba(16,32,31,0.55)' : 'rgba(213,230,227,0.6)');
  const photoBg = light ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.09)';

  return (
    <View style={{ width, height: width / CARD_RATIO, borderRadius: 20 * k, borderWidth: Math.max(1, 2 * k), borderColor: border, backgroundColor: bg, overflow: 'hidden' }}>
      <View style={{ paddingHorizontal: 24 * k, paddingTop: 18 * k }}>
        <Image
          source={data.logoUri ? { uri: data.logoUri } : DEFAULT_LOGO}
          style={{ height: logoH, width: logoH * LOGO_RATIO, maxWidth: 300 * k }}
          resizeMode="contain"
        />
        <Text style={{ color: strong, fontSize: 15 * k, fontWeight: '700', marginTop: 8 * k }}>Carteira de Identidade Estudantil</Text>
        <View style={{ marginTop: 6 * k, maxWidth: 440 * k }}>
          {rows.map(([label, value]) => (
            <Text key={label} numberOfLines={1} style={{ color: soft, fontSize: 12.5 * k, lineHeight: 20 * k }}>
              <Text style={{ color: strong, fontWeight: '700' }}>{label}: </Text>
              {dash(value)}
            </Text>
          ))}
        </View>
      </View>

      {data.showPhoto && (
      <View style={{ position: 'absolute', right: 24 * k, top: 66 * k, width: 92 * k, height: 118 * k, borderRadius: 12 * k, borderWidth: Math.max(1, 2 * k), borderColor: border, backgroundColor: photoBg, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
        {data.photoUri ? (
          <Image source={{ uri: data.photoUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        ) : (
          <Text style={{ color: border, fontSize: 11 * k, fontWeight: '700' }}>FOTO</Text>
        )}
      </View>
      )}

      {data.showBanner ? (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 24 * k, backgroundColor: bannerBg, alignItems: 'center', justifyContent: 'center' }}>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5} style={{ fontSize: 10.5 * k, fontWeight: '800', color: bannerInk, letterSpacing: 1 * k, paddingHorizontal: 12 * k }}>{data.bannerText.trim() ? data.bannerText.toUpperCase() : DEFAULT_BANNER}</Text>
        </View>
      ) : (
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={{ position: 'absolute', left: 24 * k, right: 16 * k, bottom: 8 * k, textAlign: 'right', fontSize: 8.5 * k, color: noticeInk }}>
          {data.noticeText.trim() ? data.noticeText : DEFAULT_NOTICE}
        </Text>
      )}
    </View>
  );
}
