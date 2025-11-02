
import { Deck } from '../types';

export const exportToAnki = (deck: Deck): void => {
  const content = deck.flashcards
    .map(card => `${card.front.replace(/\t/g, ' ')}\t${card.back.replace(/\t/g, ' ')}`)
    .join('\n');
  
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `${deck.title.replace(/\s+/g, '_')}_anki_deck.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
