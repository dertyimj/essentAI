import React from 'react';
import { motion } from 'motion/react';
import { useLanguage } from '../services/i18n';
import { FileText, Network, ChevronRight, Layers } from 'lucide-react';

interface ChoiceScreenProps {
  onChoice: (choice: 'flashcards' | 'mindmap') => void;
  onCancel: () => void;
}

export const ChoiceScreen: React.FC<ChoiceScreenProps> = ({ onChoice, onCancel }) => {
  const { t } = useLanguage();

  return (
    <div className="fixed inset-0 z-[100] h-[100dvh] w-full bg-surface text-white flex flex-col items-center justify-center p-6 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <span className="text-xs uppercase tracking-[0.4em] text-on-surface-variant font-bold mb-4 block">
          {t('chooseOutput')}
        </span>
        <h1 className="text-4xl md:text-6xl font-semibold tracking-tight leading-none mb-4">
          {t('refinementPath')}
        </h1>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl">
        {/* Flashcards Option */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onChoice('flashcards')}
          className="group relative bg-surface-container-low border border-outline-variant/10 p-8 rounded-[1.5rem] text-left overflow-hidden transition-all duration-300 hover:bg-surface-container-high hover:border-outline-variant/30"
        >
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <Layers size={120} />
          </div>
          <div className="relative z-10">
            <div className="w-12 h-12 bg-surface-container-highest text-on-surface rounded-2xl flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-on-primary transition-colors">
              <Layers size={24} />
            </div>
            <h2 className="text-2xl font-semibold mb-2 tracking-tight">
              {t('flashcardsOption')}
            </h2>
            <p className="text-on-surface-variant text-sm leading-relaxed mb-8 max-w-[200px]">
              {t('flashcardsDesc')}
            </p>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-on-surface-variant group-hover:text-primary group-hover:gap-4 transition-all">
              {t('generate')} <ChevronRight size={14} />
            </div>
          </div>
        </motion.button>

        {/* Mind Map Option */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onChoice('mindmap')}
          className="group relative bg-surface-container-low border border-outline-variant/10 p-8 rounded-[1.5rem] text-left overflow-hidden transition-all duration-300 hover:bg-surface-container-high hover:border-outline-variant/30"
        >
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <Network size={120} />
          </div>
          <div className="relative z-10">
            <div className="w-12 h-12 bg-surface-container-highest text-on-surface rounded-2xl flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-on-primary transition-colors">
              <Network size={24} />
            </div>
            <h2 className="text-2xl font-semibold mb-2 tracking-tight">
              {t('mindMapOption')}
            </h2>
            <p className="text-on-surface-variant text-sm leading-relaxed mb-8 max-w-[200px]">
              {t('mindMapDesc')}
            </p>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-on-surface-variant group-hover:text-primary group-hover:gap-4 transition-all">
              {t('generate')} <ChevronRight size={14} />
            </div>
          </div>
        </motion.button>
      </div>

      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        onClick={onCancel}
        className="mt-12 text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant hover:text-white transition-colors"
      >
        {t('cancel')}
      </motion.button>
    </div>
  );
};
