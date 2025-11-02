
import React, { useState, useEffect, useMemo } from 'react';
import { Deck, Flashcard } from '../types';
import { exportToAnki } from '../utils/fileUtils';
import { updateSrsData } from '../utils/srsUtils';
import { DownloadIcon } from './icons/DownloadIcon';
import { SaveIcon } from './icons/SaveIcon';

interface FlashcardViewProps {
  deck: Deck;
  onSaveDeck: (deck: Deck) => void;
  setIsLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

const FlashcardView: React.FC<FlashcardViewProps> = ({ deck, onSaveDeck, setIsLoading, setError }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [notification, setNotification] = useState<string | null>('');
  const [studyingDeck, setStudyingDeck] = useState<Deck>(JSON.parse(JSON.stringify(deck)));
  
  const dueCards = useMemo(() => {
    const now = new Date();
    return studyingDeck.flashcards.filter(card => new Date(card.srs.dueDate) <= now);
  }, [studyingDeck]);
  
  const [reviewQueue, setReviewQueue] = useState<Flashcard[]>(dueCards);

  useEffect(() => {
     setStudyingDeck(JSON.parse(JSON.stringify(deck)));
  }, [deck]);

  useEffect(() => {
    const now = new Date();
    setReviewQueue(studyingDeck.flashcards.filter(card => new Date(card.srs.dueDate) <= now));
  }, [studyingDeck]);


  const currentCard = reviewQueue[0];

  const handleReview = (performance: 'again' | 'good' | 'easy') => {
    if (!currentCard) return;
    setIsFlipped(false);

    setTimeout(() => {
        const updatedCard = updateSrsData(currentCard, performance);
        
        const updatedFlashcards = studyingDeck.flashcards.map(fc => 
            fc.front === updatedCard.front && fc.back === updatedCard.back ? updatedCard : fc
        );

        setStudyingDeck(prev => ({ ...prev, flashcards: updatedFlashcards }));

        if (performance === 'again') {
            // Move card to the back of the queue to see it again soon
            setReviewQueue(prev => [...prev.slice(1), currentCard]);
        } else {
            // Card was answered correctly, remove from this session's queue
            setReviewQueue(prev => prev.slice(1));
        }
    }, 200);
  };
  
  const handleSave = () => {
    onSaveDeck(studyingDeck);
  }

  if (!currentCard) {
    return (
        <div className="flex flex-col items-center justify-center h-full animate-fadeIn p-4 text-center">
            <h2 className="text-3xl font-bold text-accent mb-4">Session Complete!</h2>
            <p className="text-xl text-light mb-8">You've reviewed all due cards for now. Great job!</p>
            <button onClick={handleSave} className="flex items-center gap-2 px-6 py-3 bg-accent text-white font-semibold rounded-lg shadow-md hover:bg-accent/80 transition-all">
                <SaveIcon className="w-5 h-5" />
                Save Progress
            </button>
        </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full animate-fadeIn p-4">
      <div className="w-full max-w-2xl">
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-light truncate">{studyingDeck.title}</h2>
            <div className="flex items-center gap-2">
                <button onClick={handleSave} className="flex items-center gap-2 p-2 bg-secondary hover:bg-primary rounded-lg transition-colors" title="Save Progress">
                    <SaveIcon className="w-5 h-5 text-accent" />
                </button>
                <button onClick={() => exportToAnki(studyingDeck)} className="flex items-center gap-2 p-2 bg-secondary hover:bg-primary rounded-lg transition-colors" title="Export to Anki">
                    <DownloadIcon className="w-5 h-5 text-accent" />
                </button>
            </div>
        </div>
        {notification && <p className="text-green-400 text-center text-sm mb-2">{notification}</p>}

        <p className="text-center text-dark-text mb-2">{reviewQueue.length} card{reviewQueue.length !== 1 && 's'} due</p>

        <div 
          className="relative w-full h-80 perspective-1000"
          onClick={() => setIsFlipped(!isFlipped)}
        >
          <div className={`absolute w-full h-full transition-transform duration-500 transform-style-preserve-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
            <div className="absolute w-full h-full backface-hidden bg-secondary rounded-xl shadow-lg flex items-center justify-center p-6 cursor-pointer">
              <p className="text-xl text-center text-light">{currentCard?.front}</p>
            </div>
            <div className="absolute w-full h-full backface-hidden rotate-y-180 bg-accent rounded-xl shadow-lg flex items-center justify-center p-6 cursor-pointer">
              <p className="text-xl text-center text-white">{currentCard?.back}</p>
            </div>
          </div>
        </div>

        {isFlipped && (
            <div className="flex justify-around items-center mt-6 animate-fadeIn">
                <button onClick={() => handleReview('again')} className="px-6 py-2 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-400 transition-colors">Again</button>
                <button onClick={() => handleReview('good')} className="px-6 py-2 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-400 transition-colors">Good</button>
                <button onClick={() => handleReview('easy')} className="px-6 py-2 bg-sky-500 text-white font-semibold rounded-lg hover:bg-sky-400 transition-colors">Easy</button>
            </div>
        )}
      </div>
    </div>
  );
};

const style = document.createElement('style');
style.innerHTML = `
  .perspective-1000 { perspective: 1000px; }
  .transform-style-preserve-3d { transform-style: preserve-3d; }
  .rotate-y-180 { transform: rotateY(180deg); }
  .backface-hidden { backface-visibility: hidden; }
`;
document.head.appendChild(style);

export default FlashcardView;