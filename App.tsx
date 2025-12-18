import React, { useState, useEffect } from 'react';
import { Mail, MessageSquareText, Menu, X, Rocket, Key, Loader2 } from 'lucide-react';
import CampaignGenerator from './components/CampaignGenerator';
import ChatBot from './components/ChatBot';

type Tab = 'campaign' | 'chat';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('campaign');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // API Key State
  const [hasKey, setHasKey] = useState(false);
  const [checkingKey, setCheckingKey] = useState(true);

  useEffect(() => {
    async function checkKey() {
      // Access aistudio safely by casting window to any to avoid type declaration conflicts
      const aistudio = (window as any).aistudio;
      if (aistudio) {
        try {
          const has = await aistudio.hasSelectedApiKey();
          setHasKey(has);
        } catch (e) {
          console.error("Error checking API key status", e);
          // Fallback: if check fails, assume we might need one if env is empty, 
          // but usually we want to force the UI if the method exists.
          setHasKey(false);
        }
      } else {
        // If not running in the specific environment with aistudio object, 
        // assume process.env.API_KEY is handled externally or locally.
        setHasKey(true); 
      }
      setCheckingKey(false);
    }
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    const aistudio = (window as any).aistudio;
    if (aistudio) {
      try {
        await aistudio.openSelectKey();
        // Assume success to mitigate race condition
        setHasKey(true);
      } catch (e) {
        console.error("Error selecting API key", e);
        alert("Failed to select API key. Please try again.");
      }
    }
  };

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  if (checkingKey) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (!hasKey) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center border border-slate-200">
          <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Key className="w-8 h-8 text-indigo-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">API Key Required</h1>
          <p className="text-slate-600 mb-6 leading-relaxed">
            To generate high-quality marketing campaigns and visuals, please select a valid API key.
          </p>
          <button 
            onClick={handleSelectKey}
            className="w-full bg-indigo-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
          >
            <Key className="w-4 h-4" /> Select API Key
          </button>
          <p className="mt-6 text-xs text-slate-500">
            Ensure you select a project with billing enabled. <br/>
            <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">
              View Billing Documentation
            </a>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Navigation Bar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
                <Rocket className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                MarketerAI
              </span>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-4">
              <button
                onClick={() => setActiveTab('campaign')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                  activeTab === 'campaign'
                    ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Mail className="w-4 h-4" />
                Campaign Generator
              </button>
              <button
                onClick={() => setActiveTab('chat')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                  activeTab === 'chat'
                    ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <MessageSquareText className="w-4 h-4" />
                AI Assistant
              </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="flex items-center md:hidden">
              <button
                onClick={toggleMobileMenu}
                className="p-2 rounded-md text-slate-600 hover:bg-slate-100"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white absolute w-full shadow-lg">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              <button
                onClick={() => handleTabChange('campaign')}
                className={`w-full text-left block px-3 py-2 rounded-md text-base font-medium ${
                  activeTab === 'campaign'
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2">
                    <Mail className="w-5 h-5" /> Campaign Generator
                </div>
              </button>
              <button
                onClick={() => handleTabChange('chat')}
                className={`w-full text-left block px-3 py-2 rounded-md text-base font-medium ${
                  activeTab === 'chat'
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2">
                    <MessageSquareText className="w-5 h-5" /> AI Assistant
                </div>
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-fade-in-up">
           {activeTab === 'campaign' ? <CampaignGenerator /> : <ChatBot />}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-slate-500">
            Powered by Google Gemini 3 Pro • Built for Marketers
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;