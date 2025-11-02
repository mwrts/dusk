
import React from 'react';
import { Deck } from '../types';
import { BookOpenIcon } from './icons/BookOpenIcon';
import { ClipboardCheckIcon } from './icons/ClipboardCheckIcon';
import { ChartBarIcon } from './icons/ChartBarIcon';
import { DocumentTextIcon } from './icons/DocumentTextIcon';

interface SavedViewProps {
  savedDecks: Deck[];
  onLoadDeck: (deck: Deck) => void;
  onLoadQuiz: (deck: Deck) => void;
  onDeleteDeck: (deckId: string) => void;
  onViewAnalytics: (deck: Deck) => void;
  onLoadSummary: (deck: Deck) => void;
}

const SavedView: React.FC<SavedViewProps> = ({ savedDecks, onLoadDeck, onLoadQuiz, onDeleteDeck, onViewAnalytics, onLoadSummary }) => {
  return (
    <div className="animate-fadeIn p-4">
      <h2 className="text-3xl font-bold text-light mb-6">Saved Content</h2>
      {savedDecks.length === 0 ? (
        <div className="text-center py-16 bg-secondary rounded-lg">
          <p className="text-lg text-dark-text">You haven't saved any study sets yet.</p>
          <p className="text-dark-text">Go to the 'Create' tab to get started!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedDecks.map((deck) => (
            <div key={deck.id} className="bg-secondary rounded-lg shadow-lg p-6 flex flex-col justify-between transition-transform transform hover:-translate-y-1">
              <div>
                <h3 className="text-xl font-bold text-light truncate mb-2">{deck.title}</h3>
                <p className="text-sm text-dark-text mb-4">
                  {deck.flashcards.length} cards, {deck.quiz.questions.length}-question quiz
                </p>
                 <p className="text-xs text-dark-text">
                  {deck.quizAttempts?.length || 0} quiz attempts
                </p>
              </div>
              <div className="flex flex-col space-y-2 mt-4">
                 <button
                    onClick={() => onLoadDeck(deck)}
                    className="w-full flex items-center justify-center px-4 py-2 bg-accent text-white font-semibold rounded-md hover:bg-accent/80 transition-colors"
                  >
                    <BookOpenIcon className="w-5 h-5 mr-2" />
                    Study Flashcards
                  </button>
                   <button
                    onClick={() => onLoadSummary(deck)}
                    className="w-full flex items-center justify-center px-4 py-2 bg-primary text-light font-semibold rounded-md hover:bg-primary/80 transition-colors"
                  >
                    <DocumentTextIcon className="w-5 h-5 mr-2" />
                    View Summary
                  </button>
                  <button
                    onClick={() => onLoadQuiz(deck)}
                    className="w-full flex items-center justify-center px-4 py-2 bg-primary text-light font-semibold rounded-md hover:bg-primary/80 transition-colors"
                  >
                    <ClipboardCheckIcon className="w-5 h-5 mr-2" />
                    Take Quiz
                  </button>
                  {deck.quizAttempts && deck.quizAttempts.length > 0 && (
                     <button
                        onClick={() => onViewAnalytics(deck)}
                        className="w-full flex items-center justify-center px-4 py-2 bg-primary text-light font-semibold rounded-md hover:bg-primary/80 transition-colors"
                      >
                       <ChartBarIcon className="w-5 h-5 mr-2" />
                       View Analytics
                      </button>
                  )}
              </div>
               <div className="mt-4 border-t border-primary pt-2 text-right">
                  <button onClick={() => onDeleteDeck(deck.id)} className="text-sm text-red-400 hover:text-red-300">
                    Delete
                  </button>
               </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedView;