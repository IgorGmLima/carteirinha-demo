import AsyncStorage from '@react-native-async-storage/async-storage';

export type CardData = {
  institution: string;
  name: string;
  course: string;
  campus: string;
  registration: string;
  document: string;
  validity: string;
  issuedAt: string;
  photoUri: string | null; // data URI
  logoUri: string | null; // data URI (PNG)
};

export const DEFAULT_CARD: CardData = {
  institution: 'Instituto Exemplo',
  name: 'Maria Exemplo da Silva',
  course: 'Bacharelado em Sistemas (fictício)',
  campus: 'Campus Demonstração',
  registration: '0000000',
  document: '000.000.000-00',
  validity: '31/12/2030',
  issuedAt: new Date().toLocaleDateString('pt-BR'),
  photoUri: null,
  logoUri: null,
};

const KEY = '@carteirinha-demo/card/v1';

export async function loadCard(): Promise<CardData> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return DEFAULT_CARD;
    return { ...DEFAULT_CARD, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_CARD;
  }
}

export async function saveCard(card: CardData): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(card));
}
