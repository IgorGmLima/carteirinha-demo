import AsyncStorage from '@react-native-async-storage/async-storage';

export type CardData = {
  institutionLine: string; // texto abaixo do logo (ex.: Centro Universitário ...)
  cardTitle: string; // título da carteirinha
  name: string;
  course: string;
  campus: string;
  registration: string;
  document: string;
  validity: string;
  issuedAt: string;
  photoUri: string | null; // data URI
  logoUri: string | null; // data URI (PNG); null = logotipo padrão
  regLabel: 'Matrícula' | 'RU'; // rótulo do número do aluno
  autoDate: boolean; // data e hora atuais do celular
  showQr: boolean; // mostrar o quadro do QR Code
  qrUri: string | null; // imagem do QR Code (JPG/PNG) escolhida pelo usuário
  showPhoto: boolean; // mostrar a foto do aluno
  showBanner: boolean; // faixa inferior
  bannerText: string; // texto da faixa (editável)
  bannerColor: string; // cor da faixa
  bannerTextColor: string; // cor das letras da faixa; '' = automática
  noticeText: string; // aviso pequeno (faixa desligada)
  noticeColor: string; // cor do aviso; '' = automática
  pageColor: string; // fundo da tela da carteirinha
  borderColor: string; // borda do cartão
  cardColor: string; // interior do cartão
};

export const DEFAULT_CARD: CardData = {
  institutionLine: 'Centro Universitário Ficticius',
  cardTitle: 'Carteira de Identidade Estudantil',
  name: 'Maria Exemplo da Silva',
  course: 'Bacharelado em Sistemas (fictício)',
  campus: 'Campus Demonstração',
  registration: '0000000',
  document: '000.000.000-00',
  validity: '31/12/2030',
  issuedAt: new Date().toLocaleDateString('pt-BR'),
  photoUri: null,
  logoUri: null,
  regLabel: 'Matrícula',
  autoDate: true,
  showQr: false,
  qrUri: null,
  showPhoto: true,
  showBanner: true,
  bannerText: 'DEMONSTRATIVO — SEM VALIDADE OFICIAL',
  bannerColor: '#E9B44C',
  bannerTextColor: '',
  noticeText: 'Documento fictício · projeto acadêmico',
  noticeColor: '',
  pageColor: '#0A1F1E',
  borderColor: '#3FA796',
  cardColor: '#0F3532',
};

const KEY = '@carteirinha-demo/card/v1';

export async function loadCard(): Promise<CardData> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return DEFAULT_CARD;
    const { institution, ...rest } = JSON.parse(raw);
    return { ...DEFAULT_CARD, ...rest };
  } catch {
    return DEFAULT_CARD;
  }
}

export async function saveCard(card: CardData): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(card));
}
