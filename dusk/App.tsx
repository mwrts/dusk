import React, { useState, useEffect } from 'react';
import { ViewMode, Deck, Quiz, Flashcard, QuizAttempt, Settings } from './types';
import Sidebar from './components/Sidebar';
import CreateView from './components/CreateView';
import FlashcardView from './components/FlashcardView';
import QuizView from './components/QuizView';
import SavedView from './components/SavedView';
import SummaryView from './components/SummaryView';
import SettingsModal from './components/SettingsModal';
import { SparklesIcon } from './components/icons/SparklesIcon';

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>(ViewMode.CREATE);
  const [activeDeck, setActiveDeck] = useState<Deck | null>(null);
  const [savedDecks, setSavedDecks] = useState<Deck[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<Settings>({
    useOpenRouter: false,
    openRouterApiKey: '',
  });

  useEffect(() => {
    try {
      const storedDecks = localStorage.getItem('studyBuddyDecks');
      if (storedDecks) {
        const parsedDecks = JSON.parse(storedDecks).map((deck: any) => ({
          ...deck,
          quiz: deck.quiz || { title: `${deck.title} Quiz`, questions: [] },
          quizAttempts: deck.quizAttempts || [],
          summary: deck.summary || 'No summary generated for this deck.',
        }));
        setSavedDecks(parsedDecks);
      }
      
      const storedSettings = localStorage.getItem('duskSettings');
      if (storedSettings) {
        setSettings(JSON.parse(storedSettings));
      }
    } catch (e) {
      console.error("Failed to load data from localStorage", e);
      setError("Could not load saved data.");
    }
  }, []);

  const handleSaveSettings = (newSettings: Settings) => {
    setSettings(newSettings);
    localStorage.setItem('duskSettings', JSON.stringify(newSettings));
  };

  const handleDeckGenerated = (newDeck: Deck) => {
    const updatedDecks = [...savedDecks, newDeck];
    setSavedDecks(updatedDecks);
    localStorage.setItem('studyBuddyDecks', JSON.stringify(updatedDecks));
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
    const updatedDecks = savedDecks.map(deck => {
        if (deck.id === deckId) {
            const newAttempts = [...(deck.quizAttempts || []), attempt];
            return { ...deck, quizAttempts: newAttempts };
        }
        return deck;
    });
    setSavedDecks(updatedDecks);
    localStorage.setItem('studyBuddyDecks', JSON.stringify(updatedDecks));
  };

  const renderView = () => {
    switch (view) {
      case ViewMode.CREATE:
        return (
          <CreateView 
            settings={settings}
            onDeckGenerated={handleDeckGenerated}
            setIsLoading={setIsLoading}
            setError={setError}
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
            deck={activeDeck}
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
        return <SavedView savedDecks={savedDecks} onLoadDeck={handleLoadDeck} onLoadQuiz={handleLoadQuiz} onDeleteDeck={handleDeleteDeck} onLoadSummary={handleLoadSummary} />;
      default:
        return <CreateView settings={settings} onDeckGenerated={handleDeckGenerated} setIsLoading={setIsLoading} setError={setError} />;
    }
  };

  return (
    <div className="flex h-screen bg-primary text-light font-sans">
      <Sidebar 
        currentView={view} 
        setView={setView} 
        isCollapsed={isSidebarCollapsed} 
        toggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        onOpenSettings={() => setIsSettingsOpen(true)}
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
        <SettingsModal 
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            settings={settings}
            onSave={handleSaveSettings}
        />
        {renderView()}
      </main>
    </div>
  );
};

export default App;
