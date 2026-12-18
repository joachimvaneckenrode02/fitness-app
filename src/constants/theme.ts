/** Kleuren van de app: een donker thema (standaard) en een licht thema. */

export type Palette = {
  background: string;
  card: string;
  cardRaised: string;
  text: string;
  textSecondary: string;
  /** Accentkleur voor knoppen en voor tekst op de achtergrond. */
  accent: string;
  onAccent: string;
  border: string;
  danger: string;
  onDanger: string;
  dangerText: string;
  done: string;
  record: string;
  onRecord: string;
  figure: { body: string; bodyFar: string; gear: string; accent: string; ground: string };
};

export type ThemeName = 'donker' | 'licht';

export const Palettes: { [N in ThemeName]: Palette } = {
  donker: {
    background: '#0F1115',
    card: '#1A1D23',
    cardRaised: '#222630',
    text: '#F4F5F7',
    textSecondary: '#9AA0AA',
    accent: '#C6F432',
    onAccent: '#0F1115',
    border: '#2A2F3A',
    danger: '#B3261E',
    onDanger: '#FFFFFF',
    dangerText: '#FF5A5F',
    done: '#34C759',
    record: '#FFC83D',
    onRecord: '#0F1115',
    figure: {
      body: '#F4F5F7',
      bodyFar: '#7C8594',
      gear: '#5A6473',
      accent: '#C6F432',
      ground: '#3A414D',
    },
  },
  licht: {
    background: '#F3F4F7',
    card: '#FFFFFF',
    cardRaised: '#E6E9EF',
    text: '#14171C',
    textSecondary: '#555D6B',
    // Limoengroen is op wit niet leesbaar; het lichte thema gebruikt een donkerder groen.
    accent: '#3F6B00',
    onAccent: '#FFFFFF',
    border: '#D3D8E0',
    danger: '#B3261E',
    onDanger: '#FFFFFF',
    dangerText: '#B3261E',
    done: '#1B7F37',
    record: '#8A5200',
    onRecord: '#FFFFFF',
    figure: {
      body: '#20252D',
      bodyFar: '#8D96A4',
      gear: '#A7AFBB',
      accent: '#5C9A00',
      ground: '#C5CBD4',
    },
  },
};

export const Spacing = {
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
} as const;
