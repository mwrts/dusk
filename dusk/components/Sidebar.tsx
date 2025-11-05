
import React from 'react';
import { ViewMode } from '../types';
import { PlusCircleIcon } from './icons/PlusCircleIcon';
import { BookOpenIcon } from './icons/BookOpenIcon';
import { ClipboardCheckIcon } from './icons/ClipboardCheckIcon';
import { SaveIcon } from './icons/SaveIcon';
import { ChevronDoubleLeftIcon } from './icons/ChevronDoubleLeftIcon';
import { DocumentTextIcon } from './icons/DocumentTextIcon';

interface SidebarProps {
  currentView: ViewMode;
  setView: (view: ViewMode) => void;
  isCollapsed: boolean;
  toggleCollapse: () => void;
  onOpenSettings: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, isCollapsed, toggleCollapse, onOpenSettings }) => {
  
  const navItems = [
    { view: ViewMode.CREATE, icon: PlusCircleIcon, label: 'Create' },
    { view: ViewMode.FLASHCARDS, icon: BookOpenIcon, label: 'Flashcards' },
    { view: ViewMode.QUIZ, icon: ClipboardCheckIcon, label: 'Quiz' },
    { view: ViewMode.SUMMARY, icon: DocumentTextIcon, label: 'Summary' },
    { view: ViewMode.SAVED, icon: SaveIcon, label: 'Saved Content' },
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
        <div className="mt-auto border-t border-primary p-2">
            <button
              onClick={onOpenSettings}
              title="Settings"
              className={`w-full p-3 rounded-lg text-dark-text hover:bg-primary hover:text-white transition-colors text-left ${isCollapsed ? 'text-center' : ''}`}
            >
              <span className={`font-semibold ${isCollapsed ? 'hidden' : 'inline'}`}>Settings</span>
            </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
