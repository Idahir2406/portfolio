export interface TextSegment {
  text: string;
  emphasis: boolean;
}

/**
 * Convierte "Products I've *built*" en segmentos para renderizar
 * la parte entre asteriscos con estilo de énfasis.
 */
export function parseEmphasis(input: string): TextSegment[] {
  return input
    .split(/(\*[^*]+\*)/g)
    .filter(Boolean)
    .map((part) =>
      part.startsWith('*') && part.endsWith('*')
        ? { text: part.slice(1, -1), emphasis: true }
        : { text: part, emphasis: false },
    );
}
