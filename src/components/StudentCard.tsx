import React, { useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';
import { CardData } from '../storage/cardStorage';
import { card as c } from '../theme';
import { isLight, normalizeHex } from '../utils/color';

export const CARD_RATIO = 3.0; // largura / altura (cartão largo, como na referência de proporções)
const DEFAULT_LOGO = require('../../assets/logo-default.png');
const LOGO_RATIO = 1132 / 179;
const DEFAULT_BANNER = 'DEMONSTRATIVO — SEM VALIDADE OFICIAL';
const DEFAULT_NOTICE = 'Documento fictício · projeto acadêmico';
const DEFAULT_TITLE = 'Carteira de Identidade Estudantil';
const dash = (v: string) => (v && v.trim() ? v : '—');

const pad2 = (n: number) => String(n).padStart(2, '0');
// 23/04/2026, 14:16:49 (data e hora do celular)
export function formatNow(d: Date) {
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}, ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

function useNow(active: boolean) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (!active) return;
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, [active]);
  return now;
}

// Desenhado para 1000 unidades de largura; tudo escala com `width`.
export default function StudentCard({ data, width }: { data: CardData; width: number }) {
  const k = width / 1000;
  const now = useNow(data.autoDate);
  const rows: [string, string][] = [
    ['Aluno', data.name],
    ['Curso', data.course],
    ['Campus', data.campus],
    [data.regLabel, data.registration],
    ['Documento', data.document],
    ['Validade', data.validity],
    ['Data', data.autoDate ? formatNow(now) : data.issuedAt],
  ];
  const bg = normalizeHex(data.cardColor) ?? c.bg;
  const border = normalizeHex(data.borderColor) ?? c.border;
  const light = isLight(bg);
  const strong = light ? '#10201F' : '#FFFFFF';
  const soft = light ? '#3A4A48' : c.text;
  const bannerBg = normalizeHex(data.bannerColor) ?? c.gold;
  const bannerInk = normalizeHex(data.bannerTextColor) ?? (isLight(bannerBg) ? '#1b2a28' : '#FFFFFF');
  const noticeInk = normalizeHex(data.noticeColor) ?? (light ? 'rgba(16,32,31,0.55)' : 'rgba(213,230,227,0.6)');
  const photoBg = light ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.09)';
  const logoH = 42 * k;
  const hasInst = !!data.institutionLine.trim();

  return (
    <View style={{ width, height: width / CARD_RATIO, borderRadius: 14 * k, borderWidth: Math.max(1, 2 * k), borderColor: border, backgroundColor: bg, overflow: 'hidden' }}>
      <View style={{ paddingTop: 21 * k }}>
        <Image
          source={data.logoUri ? { uri: data.logoUri } : DEFAULT_LOGO}
          style={{ marginLeft: 13 * k, height: logoH, width: logoH * LOGO_RATIO, maxWidth: 420 * k }}
          resizeMode="contain"
        />
        <View style={{ paddingLeft: 24 * k, marginTop: (hasInst ? 11 : 11 + 12) * k }}>
          {hasInst ? (
            <Text numberOfLines={1} style={{ color: strong, fontSize: 16.5 * k, lineHeight: 24 * k, fontWeight: '700' }}>{data.institutionLine}</Text>
          ) : null}
          <Text numberOfLines={1} style={{ color: strong, fontSize: 16.5 * k, lineHeight: 24 * k, fontWeight: '700' }}>{data.cardTitle.trim() ? data.cardTitle : DEFAULT_TITLE}</Text>
          <View style={{ marginTop: 7 * k, maxWidth: 700 * k }}>
            {rows.map(([label, value]) => (
              <Text key={label} numberOfLines={1} style={{ color: soft, fontSize: 13.5 * k, lineHeight: 23.5 * k }}>
                <Text style={{ color: strong, fontWeight: '700' }}>{label}: </Text>
                {dash(value)}
              </Text>
            ))}
          </View>
        </View>
      </View>

      {data.showPhoto && (
        <View style={{ position: 'absolute', right: 24 * k, top: 50 * k, width: 96 * k, height: 120 * k, borderRadius: 12 * k, borderWidth: Math.max(1, 2 * k), borderColor: border, backgroundColor: photoBg, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
          {data.photoUri ? (
            <Image source={{ uri: data.photoUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
          ) : (
            <Text style={{ color: border, fontSize: 13 * k, fontWeight: '700' }}>FOTO</Text>
          )}
        </View>
      )}

      {data.showQr && (
        <View style={{ position: 'absolute', right: 24 * k, top: (data.showPhoto ? 178 : 50) * k, width: 92 * k, height: 92 * k, borderRadius: 10 * k, borderWidth: Math.max(1, 2 * k), borderColor: border, backgroundColor: photoBg, padding: 5 * k }}>
          <View style={{ flex: 1, borderRadius: 3 * k, backgroundColor: '#FFFFFF', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
            {data.qrUri ? (
              <Image source={{ uri: data.qrUri }} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
            ) : (
              <Text style={{ color: '#9AA5A8', fontSize: 13 * k, fontWeight: '700' }}>QR</Text>
            )}
          </View>
        </View>
      )}

      {data.showBanner ? (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 22 * k, backgroundColor: bannerBg, alignItems: 'center', justifyContent: 'center' }}>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5} style={{ fontSize: 11 * k, fontWeight: '800', color: bannerInk, letterSpacing: 1 * k, paddingHorizontal: 12 * k }}>{data.bannerText.trim() ? data.bannerText.toUpperCase() : DEFAULT_BANNER}</Text>
        </View>
      ) : (
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={{ position: 'absolute', left: 24 * k, right: 16 * k, bottom: 8 * k, textAlign: 'right', fontSize: 9 * k, color: noticeInk }}>
          {data.noticeText.trim() ? data.noticeText : DEFAULT_NOTICE}
        </Text>
      )}
    </View>
  );
}
