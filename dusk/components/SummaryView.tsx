
import React from 'react';
import { Deck } from '../types';

interface SummaryViewProps {
  deck: Deck;
}

const SummaryView: React.FC<SummaryViewProps> = ({ deck }) => {
  return (
    <div className="animate-fadeIn p-4 h-full flex flex-col">
      <h2 className="text-3xl font-bold text-light mb-4 flex-shrink-0">{deck.title}</h2>
      <div className="bg-secondary rounded-lg p-6 flex-grow overflow-y-auto">
        <h3 className="text-xl font-semibold text-accent mb-4">Summary</h3>
        <p className="text-light whitespace-pre-wrap leading-relaxed">
          {deck.summary}
        </p>
      </div>
    </div>
  );
};

export default SummaryView;
