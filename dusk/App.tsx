import React, { useState, useEffect } from 'react';
import { ViewMode, Deck, Quiz, Flashcard, QuizAttempt } from './types';
import Sidebar from './components/Sidebar';
import CreateView from './components/CreateView';
import FlashcardView from './components/FlashcardView';
import QuizView from './components/QuizView';
import SavedView from './components/SavedView';
import AnalyticsView from './components/AnalyticsView';
import SummaryView from './components/SummaryView';
import { SparklesIcon } from './components/icons/SparklesIcon';

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>(ViewMode.CREATE);
  const [activeDeck, setActiveDeck] = useState<Deck | null>(null);
  const [activeDeckForAnalytics, setActiveDeckForAnalytics] = useState<Deck | null>(null);
  const [savedDecks, setSavedDecks] = useState<Deck[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [openRouterApiKey, setOpenRouterApiKey] = useState<string>(() => {
    if (typeof window === 'undefined') {
      return '';
    }
    return localStorage.getItem('openRouterApiKey') || '';
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('openRouterApiKey', openRouterApiKey);
    }
  }, [openRouterApiKey]);

  useEffect(() => {
    try {
      const storedDecks = localStorage.getItem('studyBuddyDecks');
      if (storedDecks) {
        // Handle migration for decks that might not have new properties
        const parsedDecks = JSON.parse(storedDecks).map((deck: any) => ({
          ...deck,
          quiz: deck.quiz || { title: `${deck.title} Quiz`, questions: [] },
          quizAttempts: deck.quizAttempts || [],
          summary: deck.summary || 'No summary generated for this deck.',
        }));
        setSavedDecks(parsedDecks);
      }
    } catch (e) {
      console.error("Failed to load data from localStorage", e);
      setError("Could not load saved data.");
    }
  }, []);

  const handleDeckGenerated = (newDeck: Deck) => {
    // Auto-save the new deck
    const updatedDecks = [...savedDecks, newDeck];
    setSavedDecks(updatedDecks);
    localStorage.setItem('studyBuddyDecks', JSON.stringify(updatedDecks));
    
    // Set as active and navigate
    setActiveDeck(newDeck);
    setView(ViewMode.FLASHCARDS);
  };
  
  const handleSaveDeck = (deckToSave: Deck) => {
    const existingIndex = savedDecks.findIndex(d => d.id === deckToSave.id);
    let updatedDecks;
    if (existingIndex > -1) {
      updatedDecks = [...savedDecks];
      updatedDecks[existingIndex] = deckToSave;
    } else {
      updatedDecks = [...savedDecks, deckToSave];
    }
    setSavedDecks(updatedDecks);
    localStorage.setItem('studyBuddyDecks', JSON.stringify(updatedDecks));
  };
  
  const handleDeleteDeck = (deckId: string) => {
    const updatedDecks = savedDecks.filter(d => d.id !== deckId);
    setSavedDecks(updatedDecks);
    localStorage.setItem('studyBuddyDecks', JSON.stringify(updatedDecks));
  };

  const handleLoadDeck = (deck: Deck) => {
    setActiveDeck(deck);
    setView(ViewMode.FLASHCARDS);
  }

  const handleLoadQuiz = (deck: Deck) => {
    setActiveDeck(deck);
    setView(ViewMode.QUIZ);
  }

  const handleLoadSummary = (deck: Deck) => {
    setActiveDeck(deck);
    setView(ViewMode.SUMMARY);
  }
  
  const handleQuizComplete = (deckId: string, attempt: QuizAttempt) => {
    let completedDeck: Deck | undefined;
    const updatedDecks = savedDecks.map(deck => {
        if (deck.id === deckId) {
            const newAttempts = [...(deck.quizAttempts || []), attempt];
            completedDeck = { ...deck, quizAttempts: newAttempts };
            return completedDeck;
        }
        return deck;
    });
    setSavedDecks(updatedDecks);
    localStorage.setItem('studyBuddyDecks', JSON.stringify(updatedDecks));
    
    if (completedDeck) {
        handleViewAnalytics(completedDeck);
    }
  };

  const handleViewAnalytics = (deck: Deck) => {
    setActiveDeckForAnalytics(deck);
    setView(ViewMode.ANALYTICS);
  }

  const renderView = () => {
    switch (view) {
      case ViewMode.CREATE:
        return (
          <CreateView
            onDeckGenerated={handleDeckGenerated}
            setIsLoading={setIsLoading}
            setError={setError}
            apiKey={openRouterApiKey}
            setApiKey={setOpenRouterApiKey}
          />
        );
      case ViewMode.FLASHCARDS:
        return activeDeck ? (
          <FlashcardView 
            deck={activeDeck} 
            onSaveDeck={handleSaveDeck}
            setIsLoading={setIsLoading}
            setError={setError}
          />
        ) : (
          <div className="text-center p-8">Select a deck to study from the 'Saved Content' tab, or create a new one.</div>
        );
      case ViewMode.QUIZ:
        return activeDeck ? (
          <QuizView 
            quiz={activeDeck.quiz} 
            deckId={activeDeck.id} 
            onQuizComplete={handleQuizComplete} 
          />
        ) : (
          <div className="text-center p-8">Select a quiz to start from the 'Saved Content' tab.</div>
        );
       case ViewMode.SUMMARY:
        return activeDeck ? (
          <SummaryView deck={activeDeck} />
        ) : (
          <div className="text-center p-8">Select a summary to view from the 'Saved Content' tab.</div>
        );
      case ViewMode.SAVED:
        return <SavedView savedDecks={savedDecks} onLoadDeck={handleLoadDeck} onLoadQuiz={handleLoadQuiz} onDeleteDeck={handleDeleteDeck} onViewAnalytics={handleViewAnalytics} onLoadSummary={handleLoadSummary} />;
      case ViewMode.ANALYTICS:
        return activeDeckForAnalytics ? (
          <AnalyticsView deck={activeDeckForAnalytics} />
        ) : (
          <div className="text-center p-8">Select a deck's analytics to view from the 'Saved Content' tab.</div>
        );
      default:
        return (
          <CreateView
            onDeckGenerated={handleDeckGenerated}
            setIsLoading={setIsLoading}
            setError={setError}
            apiKey={openRouterApiKey}
            setApiKey={setOpenRouterApiKey}
          />
        );
    }
  };

  return (
    <div className="flex h-screen bg-primary text-light font-sans">
      <Sidebar
        currentView={view}
        setView={setView}
        isCollapsed={isSidebarCollapsed}
        toggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        apiKey={openRouterApiKey}
        setApiKey={setOpenRouterApiKey}
      />
      <main className={`flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto relative transition-all duration-300 ${isSidebarCollapsed ? 'ml-16' : 'ml-64'}`}>
        {isLoading && (
          <div className="absolute inset-0 bg-primary bg-opacity-75 flex flex-col items-center justify-center z-50">
            <SparklesIcon className="w-16 h-16 text-accent animate-pulse" />
            <p className="mt-4 text-lg text-dark-text">AI is thinking...</p>
          </div>
        )}
        {error && (
            <div className="absolute top-5 right-5 bg-red-500 text-white p-4 rounded-lg shadow-lg animate-fadeIn z-50">
                <p>{error}</p>
                <button onClick={() => setError(null)} className="absolute top-1 right-2 text-lg">&times;</button>
            </div>
        )}
        {renderView()}
      </main>
    </div>
  );
};

export default App;