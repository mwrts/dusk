
import React from 'react';
import { ViewMode } from '../types';
import { PlusCircleIcon } from './icons/PlusCircleIcon';
import { BookOpenIcon } from './icons/BookOpenIcon';
import { ClipboardCheckIcon } from './icons/ClipboardCheckIcon';
import { SaveIcon } from './icons/SaveIcon';
import { ChartBarIcon } from './icons/ChartBarIcon';
import { ChevronDoubleLeftIcon } from './icons/ChevronDoubleLeftIcon';
import { DocumentTextIcon } from './icons/DocumentTextIcon';

interface SidebarProps {
  currentView: ViewMode;
  setView: (view: ViewMode) => void;
  isCollapsed: boolean;
  toggleCollapse: () => void;
  apiKey: string;
  setApiKey: (key: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, isCollapsed, toggleCollapse, apiKey, setApiKey }) => {
  
  const navItems = [
    { view: ViewMode.CREATE, icon: PlusCircleIcon, label: 'Create' },
    { view: ViewMode.FLASHCARDS, icon: BookOpenIcon, label: 'Flashcards' },
    { view: ViewMode.QUIZ, icon: ClipboardCheckIcon, label: 'Quiz' },
    { view: ViewMode.SUMMARY, icon: DocumentTextIcon, label: 'Summary' },
    { view: ViewMode.SAVED, icon: SaveIcon, label: 'Saved Content' },
    { view: ViewMode.ANALYTICS, icon: ChartBarIcon, label: 'Analytics' },
  ];

  return (
    <>
      <aside className={`bg-secondary flex flex-col fixed top-0 left-0 h-full z-60 transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-64'}`}>
        <div className={`flex items-center border-b border-primary h-16 relative ${isCollapsed ? 'justify-center' : 'justify-start p-4'}`}>
          <h1 className={`text-3xl font-brand transition-opacity duration-300 animate-text-gradient ${isCollapsed ? 'hidden' : 'block'}`}>dusk</h1>
          <button onClick={toggleCollapse} className="absolute -right-3 top-1/2 -translate-y-1/2 bg-accent text-white p-1 rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-secondary focus:ring-white">
            <ChevronDoubleLeftIcon className={`w-4 h-4 transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <nav className="flex-1 mt-4">
          <ul>
            {navItems.map((item) => (
              <li key={item.view} className={`mb-2 ${isCollapsed ? 'px-2' : 'px-4'}`}>
                <button
                  onClick={() => setView(item.view)}
                  title={item.label}
                  className={`flex items-center w-full p-3 rounded-lg transition-colors duration-200 ${isCollapsed ? 'justify-center' : ''} ${
                    currentView === item.view
                      ? 'bg-accent text-white'
                      : 'text-dark-text hover:bg-primary hover:text-white'
                  }`}
                >
                  <item.icon className="h-6 w-6" />
                  <span className={`font-semibold transition-opacity duration-300 ${isCollapsed ? 'hidden' : 'block ml-4'}`}>{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {isCollapsed ? (
          <div className="p-2 border-t border-primary flex flex-col items-center gap-2">
            <button
              onClick={toggleCollapse}
              title="Expand to enter your OpenRouter API key"
              className="w-full bg-accent text-white text-xs font-semibold py-2 px-2 rounded-lg hover:bg-accent/80 transition-colors"
            >
              Set API Key
            </button>
          </div>
        ) : (
          <div className="p-4 border-t border-primary space-y-2">
            <label htmlFor="sidebar-openrouter-key" className="block text-xs font-semibold text-light uppercase tracking-wide">
              OpenRouter API Key
            </label>
            <input
              id="sidebar-openrouter-key"
              type="password"
              value={apiKey}
              onChange={(event) => setApiKey(event.target.value)}
              placeholder="sk-or-..."
              className="w-full p-2 bg-primary border border-secondary rounded-lg text-sm focus:ring-2 focus:ring-accent focus:outline-none"
            />
            <p className="text-[10px] text-dark-text leading-snug">
              Stored locally in your browser. Requests use <span className="font-semibold">openrouter.ai</span> with <span className="font-semibold">google/gemini-2.5-flash-lite</span>.
            </p>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;