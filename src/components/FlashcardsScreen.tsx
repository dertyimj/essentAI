import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../services/i18n';
import { ChevronLeft, Share2, MessageSquare, ChevronRight, Layers } from 'lucide-react';

interface Flashcard {
  front: string;
  back: string;
}

interface FlashcardsData {
  cards: Flashcard[];
}

interface FlashcardsScreenProps {
  data: FlashcardsData;
  onBack: () => void;
  onChat: () => void;
}

export const FlashcardsScreen: React.FC<FlashcardsScreenProps> = ({ data, onBack, onChat }) => {
  const { t } = useLanguage();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const handleNext = () => {
    if (currentIndex < data.cards.length - 1) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex(prev => prev + 1), 150);
      
      // Update studied cards in local storage
      const studied = parseInt(localStorage.getItem('essentai-cards-studied') || '0', 10);
      localStorage.setItem('essentai-cards-studied', (studied + 1).toString());
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => setCurrentIndex(prev => prev - 1), 150);
    }
  };

  const currentCard = data?.cards?.[currentIndex];

  if (!data?.cards || data.cards.length === 0) {
    return (
      <div className="fixed inset-0 z-[100] h-[100dvh] w-full bg-surface text-white p-6 flex flex-col items-center justify-center">
        <p className="text-on-surface-variant mb-4">{t('noData') || 'No flashcards available'}</p>
        <button onClick={onBack} className="px-6 py-2 bg-primary text-on-primary rounded-full uppercase tracking-widest text-xs font-bold">{t('backToCanvas')}</button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] h-[100dvh] w-full bg-surface text-white p-4 md:p-6 overflow-y-auto flex flex-col">
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={onBack}
        className="flex items-center gap-2 text-on-surface-variant hover:text-white transition-colors mb-8 sticky top-0 z-50 bg-surface/80 backdrop-blur-md py-2 w-max"
      >
        <ChevronLeft size={20} />
        <span className="text-sm uppercase tracking-widest font-medium">{t('backToCanvas')}</span>
      </motion.button>

      <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center md:text-left"
        >
          <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs uppercase tracking-[0.2em] text-primary font-bold">
              {t('flashcards')}
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-semibold tracking-tight leading-none">
            {t('intelligenceRefined')}
          </h1>
        </motion.div>

        {/* Flashcard Container */}
        <div className="flex-1 flex flex-col items-center justify-center relative perspective-1000">
          <div className="text-on-surface-variant text-xs font-bold uppercase tracking-widest mb-6">
            {t('cardOf')} {currentIndex + 1} {t('of')} {data.cards.length}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="relative w-full max-w-2xl aspect-[4/3] md:aspect-[16/9] cursor-pointer group"
              onClick={() => setIsFlipped(!isFlipped)}
              style={{ perspective: 1000 }}
            >
              <motion.div
                className="w-full h-full relative preserve-3d duration-500"
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Front */}
                <div 
                  className="absolute inset-0 backface-hidden bg-surface-container-low border border-outline-variant/20 rounded-[2rem] p-6 md:p-12 flex flex-col items-center justify-center text-center shadow-2xl overflow-y-auto scrollbar-hide"
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  <div className="absolute top-4 left-4 md:top-6 md:left-6 text-primary/20">
                    <Layers className="w-8 h-8 md:w-12 md:h-12" />
                  </div>
                  <h2 className="text-xl md:text-4xl font-semibold leading-tight text-white mt-8 md:mt-0">
                    {currentCard.front}
                  </h2>
                  <div className="absolute bottom-4 md:bottom-6 text-on-surface-variant text-[10px] uppercase tracking-widest font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                    {t('clickToFlip')}
                  </div>
                </div>

                {/* Back */}
                <div 
                  className="absolute inset-0 backface-hidden bg-primary text-on-primary border border-primary/50 rounded-[2rem] p-6 md:p-12 flex flex-col items-center justify-center text-center shadow-2xl overflow-y-auto scrollbar-hide"
                  style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                >
                  <p className="text-lg md:text-3xl font-medium leading-relaxed">
                    {currentCard.back}
                  </p>
                </div>
              </motion.div>
            </motion.div>
          </AnimatePresence>

          {/* Controls */}
          <div className="flex flex-col items-center gap-6 mt-12">
            <div className="flex items-center gap-6">
              <button 
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className="w-14 h-14 rounded-full bg-surface-container-high border border-outline-variant/20 flex items-center justify-center text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-surface-bright transition-colors"
              >
                <ChevronLeft size={24} />
              </button>
              <button 
                onClick={handleNext}
                disabled={currentIndex === data.cards.length - 1}
                className="w-14 h-14 rounded-full bg-surface-container-high border border-outline-variant/20 flex items-center justify-center text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-surface-bright transition-colors"
              >
                <ChevronRight size={24} />
              </button>
            </div>
            
            {/* Back to Menu Button (appears on last card) */}
            <AnimatePresence>
              {currentIndex === data.cards.length - 1 && (
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  onClick={onBack}
                  className="px-6 py-3 bg-surface-container-high text-on-surface border border-outline-variant/20 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-surface-bright transition-colors"
                >
                  {t('backToMenu')}
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-16 flex flex-wrap gap-4 justify-center"
        >
          <button className="flex items-center gap-3 bg-surface-container-high text-on-surface border border-outline-variant/20 px-8 py-4 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-surface-bright transition-colors group">
            <Share2 size={16} className="group-hover:scale-110 transition-transform text-primary" />
            {t('exportFlashcards')}
          </button>
          <button 
            onClick={onChat}
            className="flex items-center gap-3 bg-primary text-on-primary px-8 py-4 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-primary-dim transition-colors group"
          >
            <MessageSquare size={16} className="group-hover:scale-110 transition-transform" />
            {t('chatWithMrmaks')}
          </button>
        </motion.div>
      </div>
    </div>
  );
};
