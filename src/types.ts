export interface RuneDetail {
  significado: string;
  guiaInterna: string;
  situacionExterna: string;
}

export interface Rune {
  id: string;
  nombre: string;
  simbolo: string;
  nota?: string;
  derecha: RuneDetail;
  invertida?: RuneDetail;
}

export interface ReadingState {
  screen: 'home' | 'intention' | 'search' | 'result';
  intention: string;
  selectedRune: Rune | null;
  isReversed: boolean;
}
