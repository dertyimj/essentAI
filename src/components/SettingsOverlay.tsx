import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Globe, Info } from 'lucide-react';
import { useLanguage } from '../services/i18n';
import { cn } from '../lib/utils';

interface SettingsOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsOverlay({ isOpen, onClose }: SettingsOverlayProps) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100]"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-surface-container-high z-[101] border-l border-outline-variant/20 shadow-2xl p-8"
          >
            <div className="flex justify-between items-center mb-12">
              <h2 className="text-2xl font-semibold text-white">{t('settings')}</h2>
              <button onClick={onClose} className="p-2 text-on-surface-variant hover:text-white transition-colors">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-8">
              {/* Language Section */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 text-on-surface-variant">
                  <Globe size={18} />
                  <span className="text-xs font-bold uppercase tracking-widest">{t('language')}</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setLanguage('en')}
                    className={cn(
                      "py-4 rounded-xl font-medium transition-all duration-300 border",
                      language === 'en' 
                        ? "bg-primary text-on-primary border-primary" 
                        : "bg-surface-container-low text-on-surface-variant border-outline-variant/10 hover:bg-surface-bright"
                    )}
                  >
                    {t('english')}
                  </button>
                  <button
                    onClick={() => setLanguage('ru')}
                    className={cn(
                      "py-4 rounded-xl font-medium transition-all duration-300 border",
                      language === 'ru' 
                        ? "bg-primary text-on-primary border-primary" 
                        : "bg-surface-container-low text-on-surface-variant border-outline-variant/10 hover:bg-surface-bright"
                    )}
                  >
                    {t('russian')}
                  </button>
                </div>
              </section>

              {/* Version Section */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 text-on-surface-variant">
                  <Info size={18} />
                  <span className="text-xs font-bold uppercase tracking-widest">{t('appVersion')}</span>
                </div>
                <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant/10">
                  <span className="text-on-surface font-mono">v1.2.4-stealth</span>
                </div>
              </section>
            </div>

            <div className="absolute bottom-12 left-8 right-8">
              <button 
                onClick={onClose}
                className="w-full py-4 bg-surface-container-highest text-white rounded-full font-bold hover:bg-surface-bright transition-colors"
              >
                {t('close')}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
