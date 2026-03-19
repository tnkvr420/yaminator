import { useState, useEffect } from 'react';
import { auth } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import CreateProject from './components/CreateProject';
import Chatbot from './components/Chatbot';
import { LogOut, Key } from 'lucide-react';

// Declare the global aistudio object
declare global {
  interface Window {
    aistudio?: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'dashboard' | 'create'>('dashboard');
  const [hasApiKey, setHasApiKey] = useState<boolean>(true); // Assume true initially, check later

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const checkApiKey = async () => {
      if (window.aistudio?.hasSelectedApiKey) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setHasApiKey(hasKey);
      }
    };
    checkApiKey();
  }, [view]);

  const handleSelectKey = async () => {
    if (window.aistudio?.openSelectKey) {
      await window.aistudio.openSelectKey();
      // Assume success to mitigate race conditions
      setHasApiKey(true);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-500">Loading...</div>;
  }

  if (!user) {
    return <Auth />;
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans">
      <header className="border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('dashboard')}>
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20">
              V
            </div>
            <span className="font-semibold tracking-tight text-lg">Veo Animator</span>
          </div>
          
          <div className="flex items-center gap-4">
            {!hasApiKey && (
              <button
                onClick={handleSelectKey}
                className="flex items-center gap-2 text-sm font-medium text-amber-400 bg-amber-400/10 hover:bg-amber-400/20 px-3 py-1.5 rounded-lg transition-colors"
              >
                <Key className="w-4 h-4" />
                Select API Key
              </button>
            )}
            <div className="flex items-center gap-3 pl-4 border-l border-zinc-800">
              <span className="text-sm text-zinc-400 hidden sm:block">{user.email}</span>
              <button
                onClick={() => signOut(auth)}
                className="text-zinc-500 hover:text-zinc-300 transition-colors p-2 rounded-lg hover:bg-zinc-800"
                title="Sign out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="py-8">
        {!hasApiKey && view === 'create' ? (
          <div className="max-w-md mx-auto mt-20 p-8 bg-zinc-900 border border-zinc-800 rounded-2xl text-center">
            <Key className="w-12 h-12 text-amber-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-zinc-100 mb-2">API Key Required</h2>
            <p className="text-zinc-400 mb-6">
              Veo 3 video generation requires a paid Google Cloud project API key.
            </p>
            <button
              onClick={handleSelectKey}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium transition-colors"
            >
              Select API Key
            </button>
            <p className="text-xs text-zinc-500 mt-4">
              <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="underline hover:text-zinc-300">
                Learn more about billing
              </a>
            </p>
          </div>
        ) : view === 'dashboard' ? (
          <Dashboard onCreateNew={() => setView('create')} />
        ) : (
          <CreateProject onComplete={() => setView('dashboard')} />
        )}
      </main>
      <Chatbot />
    </div>
  );
}
