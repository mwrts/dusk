
import { Flashcard, SrsData } from '../types';

// Intervals in days for each stage
const srsIntervals = [1, 3, 7, 16, 35, 70, 150];

const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

export const updateSrsData = (card: Flashcard, performance: 'again' | 'good' | 'easy'): Flashcard => {
  let newStage = card.srs.stage;

  switch (performance) {
    case 'again':
      // If the user gets it wrong, move it back a stage (but not below 0)
      newStage = Math.max(0, newStage - 1);
      break;
    case 'good':
      // Move to the next stage
      newStage = newStage + 1;
      break;
    case 'easy':
      // Skip a stage, rewarding strong recall
      newStage = newStage + 2;
      break;
  }
  
  // Cap the stage at the max interval length
  const finalStage = Math.min(newStage, srsIntervals.length - 1);
  
  const intervalDays = srsIntervals[finalStage];
  const newDueDate = addDays(new Date(), intervalDays);

  const updatedSrs: SrsData = {
    stage: finalStage,
    dueDate: newDueDate.toISOString(),
  };

  return { ...card, srs: updatedSrs };
};
