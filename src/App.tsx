import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Layout } from './components/Layout';
import { StartScreen } from './components/StartScreen';
import { UploadModal } from './components/UploadModal';
import { FlashcardsScreen } from './components/FlashcardsScreen';
import { ShopScreen } from './components/ShopScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { SettingsOverlay } from './components/SettingsOverlay';
import { generateFlashcardsData, generateMindMapData } from './services/gemini';
import { useLanguage } from './services/i18n';
import { Loader2, AlertCircle } from 'lucide-react';
import { ChoiceScreen } from './components/ChoiceScreen';
import { MindMapScreen } from './components/MindMapScreen';
import { ChatScreen } from './components/ChatScreen';
import { useAuth } from './contexts/AuthContext';
import { AuthModal } from './components/AuthModal';
import { ProfileSetupModal } from './components/ProfileSetupModal';

type Screen = 'start' | 'flashcards' | 'loading' | 'choice' | 'mindmap' | 'chat';
type Tab = 'start' | 'shop' | 'profile';

interface Refinement {
  id: string;
  fileName: string;
  time: string;
  status: 'DONE' | 'SAVED';
  type?: 'flashcards' | 'mindmap';
  mindMapData?: any;
  flashcardsData?: any;
}

export default function App() {
  const { language, t } = useLanguage();
  const { user, isLoading, login } = useAuth();
  
  const [activeTab, setActiveTab] = useState<Tab>('start');
  const [currentScreen, setCurrentScreen] = useState<Screen>('start');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [flashcardsData, setFlashcardsData] = useState<any>(null);
  const [mindMapData, setMindMapData] = useState<any>(null);
  const [chatContext, setChatContext] = useState<string>('');
  const [pendingFile, setPendingFile] = useState<{ base64: string; type: string; name: string } | null>(null);
  const [refinements, setRefinements] = useState<Refinement[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileEditOpen, setIsProfileEditOpen] = useState(false);

  useEffect(() => {
    const fetchRefinements = async () => {
      try {
        const response = await fetch('/api/refinements', { credentials: 'include' });
        if (response.ok) {
          const data = await response.json();
          setRefinements(data);
        }
      } catch (error) {
        console.error("Failed to fetch refinements:", error);
      }
    };
    if (user) {
      fetchRefinements();
    } else {
      setRefinements([]);
    }
  }, [user]);

  const handleUploadClick = () => {
    if (!user) {
      setIsAuthModalOpen(true);
    } else {
      setIsUploadModalOpen(true);
    }
  };

  const handleFileUpload = async (file: File) => {
    setIsUploadModalOpen(false);
    setUploadedFileName(file.name);

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          resolve(result.split(',')[1]);
        };
        reader.onerror = (e) => reject(new Error("File reading failed: " + e));
        reader.readAsDataURL(file);
      });

      setPendingFile({ base64, type: file.type, name: file.name });
      setCurrentScreen('choice');
    } catch (error) {
      console.error("File Read Error:", error);
      setFlashcardsData(null);
      setCurrentScreen('start');
    }
  };

  const handleChoice = async (choice: 'flashcards' | 'mindmap') => {
    if (!pendingFile) return;
    
    setCurrentScreen('loading');
    try {
      let newRefinement: Refinement;
      if (choice === 'flashcards') {
        const result = await generateFlashcardsData(pendingFile.base64, pendingFile.type, language);
        setFlashcardsData(result);
        setChatContext(`Flashcards of ${pendingFile.name}:\n${result.cards.map((c: any) => `Q: ${c.front}\nA: ${c.back}`).join('\n\n')}`);
        
        newRefinement = {
          id: Date.now().toString(),
          fileName: pendingFile.name,
          time: 'Just now',
          status: 'DONE',
          type: 'flashcards',
          flashcardsData: result
        };
      } else {
        const result = await generateMindMapData(pendingFile.base64, pendingFile.type, language);
        setMindMapData(result);
        
        const flattenMindMap = (node: any, depth = 0): string => {
          let text = `${'  '.repeat(depth)}- ${node.name}\n`;
          if (node.children) {
            node.children.forEach((child: any) => {
              text += flattenMindMap(child, depth + 1);
            });
          }
          return text;
        };
        setChatContext(`Mind Map of ${pendingFile.name}:\n${flattenMindMap(result)}`);
        
        const created = parseInt(localStorage.getItem('essentai-mindmaps-created') || '0', 10);
        localStorage.setItem('essentai-mindmaps-created', (created + 1).toString());

        newRefinement = {
          id: Date.now().toString(),
          fileName: pendingFile.name,
          time: 'Just now',
          status: 'DONE',
          type: 'mindmap',
          mindMapData: result
        };
      }

      try {
        await fetch('/api/refinements', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(newRefinement)
        });
        setRefinements(prev => [newRefinement, ...prev]);
      } catch (error) {
        console.error("Failed to save refinement to backend:", error);
        setRefinements(prev => [newRefinement, ...prev]);
      }

      if (choice === 'flashcards') setCurrentScreen('flashcards');
      else setCurrentScreen('mindmap');

    } catch (error) {
      console.error("Processing Error:", error);
      setError(error instanceof Error ? error.message : "An unexpected error occurred during processing.");
      setCurrentScreen('start');
    } finally {
      setPendingFile(null);
    }
  };

  const handleViewRefinement = (refinement: Refinement) => {
    setUploadedFileName(refinement.fileName);
    if (refinement.type === 'mindmap') {
      setMindMapData(refinement.mindMapData);
      
      const flattenMindMap = (node: any, depth = 0): string => {
        if (!node) return '';
        let text = `${'  '.repeat(depth)}- ${node.name}\n`;
        if (node.children) {
          node.children.forEach((child: any) => {
            text += flattenMindMap(child, depth + 1);
          });
        }
        return text;
      };
      setChatContext(`Mind Map of ${refinement.fileName}:\n${flattenMindMap(refinement.mindMapData)}`);
      setCurrentScreen('mindmap');
    } else {
      setFlashcardsData(refinement.flashcardsData);
      setChatContext(`Flashcards of ${refinement.fileName}:\n${refinement.flashcardsData?.cards?.map((c: any) => `Q: ${c.front}\nA: ${c.back}`).join('\n\n')}`);
      setCurrentScreen('flashcards');
    }
  };

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <Loader2 size={48} className="animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Layout 
      activeTab={activeTab} 
      onTabChange={handleTabChange}
      onAvatarClick={() => setIsProfileEditOpen(true)}
    >
      <AnimatePresence mode="wait">
        {activeTab === 'start' && (
          <motion.div key="start-tab" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <AnimatePresence mode="wait">
              {currentScreen === 'start' && (
                <>
                  {error && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-destructive/10 border border-destructive/20 p-4 rounded-2xl flex items-center gap-3 text-destructive text-sm mb-6"
                    >
                      <AlertCircle size={18} />
                      <p className="flex-1">{error}</p>
                      <button onClick={() => setError(null)} className="text-xs font-bold uppercase tracking-widest opacity-50 hover:opacity-100">Dismiss</button>
                    </motion.div>
                  )}
                  <StartScreen 
                    key="start-screen" 
                    onUploadClick={handleUploadClick} 
                    refinements={refinements}
                    onRefinementClick={handleViewRefinement}
                  />
                </>
              )}

              {currentScreen === 'loading' && (
                <motion.div 
                  key="loading-screen"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center min-h-[60vh] space-y-6"
                >
                  <Loader2 className="text-primary animate-spin" size={48} />
                  <div className="text-center">
                    <h2 className="text-2xl font-medium text-white mb-2">{t('refiningIntelligence')}</h2>
                    <p className="text-on-surface-variant text-sm uppercase tracking-widest">{t('processing')} {uploadedFileName}...</p>
                  </div>
                </motion.div>
              )}

              {currentScreen === 'flashcards' && flashcardsData && (
                <FlashcardsScreen 
                  key="flashcards-screen"
                  data={flashcardsData}
                  onBack={() => setCurrentScreen('start')}
                  onChat={() => setCurrentScreen('chat')}
                />
              )}

              {currentScreen === 'choice' && (
                <ChoiceScreen
                  key="choice-screen"
                  onChoice={handleChoice}
                  onCancel={() => setCurrentScreen('start')}
                />
              )}

              {currentScreen === 'mindmap' && (
                <MindMapScreen
                  key="mindmap-screen"
                  data={mindMapData}
                  onBack={() => setCurrentScreen('start')}
                  onChat={() => setCurrentScreen('chat')}
                />
              )}

              {currentScreen === 'chat' && (
                <ChatScreen
                  key="chat-screen"
                  context={chatContext}
                  onBack={() => {
                    if (mindMapData && chatContext.includes('Mind Map')) setCurrentScreen('mindmap');
                    else setCurrentScreen('flashcards');
                  }}
                />
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {activeTab === 'shop' && <ShopScreen key="shop-tab" onRequiresAuth={() => setIsAuthModalOpen(true)} />}
        {activeTab === 'profile' && <ProfileScreen key="profile-tab" onSettingsClick={() => setIsSettingsOpen(true)} />}
      </AnimatePresence>

      <UploadModal 
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUpload={handleFileUpload}
      />

      <SettingsOverlay 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      <AuthModal 
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      {/* Profile Edit Trigger */}
      <ProfileSetupModal
        isOpen={isProfileEditOpen}
        onClose={() => setIsProfileEditOpen(false)}
        isEditMode={true}
      />

      {/* Onboarding Trigger */}
      {user && user.onboarding_complete === 0 && !isProfileEditOpen && (
        <ProfileSetupModal isOpen={true} onClose={() => {}} />
      )}
    </Layout>
  );
}
