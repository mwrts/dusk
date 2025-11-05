import React, { useState, useEffect } from 'react';
import { Settings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  onSave: (settings: Settings) => void;
}

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_MODEL = 'google/gemini-2.5-flash-lite';

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, settings, onSave }) => {
  const [localSettings, setLocalSettings] = useState<Settings>(settings);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings, isOpen]);

  const handleSave = () => {
    onSave(localSettings);
    onClose();
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div 
        className="fixed inset-0 bg-primary bg-opacity-70 z-50 flex items-center justify-center animate-fadeIn"
        onClick={onClose}
    >
      <div 
        className="bg-secondary rounded-lg shadow-xl w-full max-w-md p-6 m-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-2xl font-bold text-light mb-4">Settings</h2>
        
        <div className="space-y-4">
            <div className="bg-primary p-4 rounded-lg">
                <label className="flex items-center cursor-pointer">
                    <input
                        type="checkbox"
                        checked={localSettings.useOpenRouter}
                        onChange={(e) => setLocalSettings({...localSettings, useOpenRouter: e.target.checked })}
                        className="h-5 w-5 rounded bg-secondary border-dark-text text-accent focus:ring-accent"
                    />
                    <span className="ml-3 text-light font-semibold">Use OpenRouter Proxy</span>
                </label>
            </div>
            
            {localSettings.useOpenRouter ? (
                <div className="space-y-3 animate-fadeIn">
                    <p className="text-sm text-dark-text">Use OpenRouter as a proxy for AI generation. Requires an OpenRouter API key.</p>
                     <div>
                        <label htmlFor="or-key" className="block text-sm font-medium text-dark-text mb-1">OpenRouter API Key</label>
                        <input
                            id="or-key"
                            type="password"
                            value={localSettings.openRouterApiKey}
                            onChange={(e) => setLocalSettings({...localSettings, openRouterApiKey: e.target.value })}
                            placeholder="sk-or-..."
                            className="w-full p-2 bg-primary border border-secondary rounded-md focus:ring-2 focus:ring-accent focus:outline-none"
                        />
                    </div>
                    <div className="text-xs text-dark-text space-y-1 bg-primary/50 p-2 rounded-md">
                        <p><strong>Proxy URL:</strong> {OPENROUTER_URL}</p>
                        <p><strong>Model Name:</strong> {OPENROUTER_MODEL}</p>
                    </div>
                </div>
            ) : (
                <div className="space-y-3 animate-fadeIn">
                    <p className="text-sm text-dark-text">Use the standard, built-in Google Gemini API for generation. This does not require a custom API key.</p>
                </div>
            )}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 bg-primary text-light font-semibold rounded-md hover:bg-primary/80 transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            className="px-4 py-2 bg-accent text-white font-semibold rounded-md hover:bg-accent/80 transition-colors"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
