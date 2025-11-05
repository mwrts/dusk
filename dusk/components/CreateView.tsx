
import React, { useState } from 'react';
import { generateStudyContent } from '../services/geminiService';
import { Deck, Flashcard, Quiz, Settings } from '../types';
import { SparklesIcon } from './icons/SparklesIcon';

interface CreateViewProps {
  onDeckGenerated: (deck: Deck) => void;
  setIsLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  settings: Settings;
}

const CreateView: React.FC<CreateViewProps> = ({ onDeckGenerated, setIsLoading, setError, settings }) => {
  const [sourceText, setSourceText] = useState('');
  const [title, setTitle] = useState('');

  const handleGenerate = async () => {
    if (!sourceText.trim() || !title.trim()) {
      setError('Please provide a title and some content to generate from.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const result = await generateStudyContent(sourceText, title, settings);
      if (result.flashcards && result.quiz && result.summary) {
        const flashcardsWithSrs: Flashcard[] = result.flashcards.map(fc => ({
          ...fc,
          srs: { stage: 0, dueDate: new Date().toISOString() }
        }));

        const newDeck: Deck = {
            id: Date.now().toString(),
            title,
            flashcards: flashcardsWithSrs,
            quiz: result.quiz,
            summary: result.summary,
            quizAttempts: []
        };
        onDeckGenerated(newDeck);

      } else {
        throw new Error("Failed to generate study content. The AI response was incomplete.");
      }
    } catch (e: any) {
      console.error('Generation failed:', e);
      setError(e.message || 'An unknown error occurred during generation.');
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="flex flex-col h-full animate-fadeIn">
      <div className="p-4 bg-secondary rounded-t-lg">
        <h2 className="text-2xl font-bold text-light">Create Study Material</h2>
        <p className="text-sm text-dark-text">Paste your notes or text below and let AI do the work.</p>
      </div>

      <div className="flex-grow flex flex-col p-4 bg-secondary/50 rounded-b-lg">
        <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter a title for your study set..."
            className="w-full p-3 mb-4 bg-primary border border-secondary rounded-lg focus:ring-2 focus:ring-accent focus:outline-none transition-shadow"
        />
        <textarea
          value={sourceText}
          onChange={(e) => setSourceText(e.target.value)}
          placeholder="Paste your content here..."
          className="w-full flex-grow p-3 bg-primary border border-secondary rounded-lg resize-none focus:ring-2 focus:ring-accent focus:outline-none transition-shadow"
        />
      </div>

      <div className="flex justify-center items-center gap-4 p-4 mt-4 bg-secondary rounded-lg">
        <button
          onClick={handleGenerate}
          disabled={!sourceText.trim() || !title.trim()}
          className="w-full sm:w-auto flex items-center justify-center px-6 py-3 bg-accent text-white font-semibold rounded-lg shadow-md hover:bg-accent/80 disabled:bg-primary disabled:text-dark-text disabled:cursor-not-allowed transition-all transform hover:scale-105"
        >
          <SparklesIcon className="w-5 h-5 mr-2" />
          Generate
        </button>
      </div>
    </div>
  );
};

export default CreateView;
