import React from 'react';
import { motion } from 'motion/react';
import { CloudUpload, Plus, Sparkles, ArrowRight, History, FileText, FileCode } from 'lucide-react';
import { cn } from '../lib/utils';
import { useLanguage } from '../services/i18n';

interface Refinement {
  id: string;
  fileName: string;
  time: string;
  status: 'DONE' | 'SAVED';
  type?: 'flashcards' | 'mindmap';
  mindMapData?: any;
  flashcardsData?: any;
}

interface StartScreenProps {
  onUploadClick: () => void;
  refinements: Refinement[];
  onRefinementClick: (refinement: Refinement) => void;
}

export function StartScreen({ onUploadClick, refinements, onRefinementClick }: StartScreenProps) {
  const { t } = useLanguage();

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-12"
    >
      <header>
        <h1 className="text-2xl xs:text-3xl sm:text-4xl md:text-7xl font-semibold tracking-tight text-white mb-4 leading-tight text-balance break-words">
          {t('uploadTitle')} <br />
          <span className="text-on-surface-variant">{t('transformTitle')}</span>
        </h1>
        <p className="text-on-surface-variant max-w-md text-xs xs:text-sm md:text-lg leading-relaxed text-balance">
          {t('heroDesc')}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Primary Drop Zone */}
        <div 
          onClick={onUploadClick}
          className="md:col-span-8 group relative overflow-hidden bg-surface-container-low rounded-[1.5rem] p-4 xs:p-6 md:p-11 transition-all duration-500 hover:bg-surface-container-high cursor-pointer border border-outline-variant/5"
        >
          <div className="absolute inset-0 glass-edge pointer-events-none" />
          <div className="relative z-10 h-full flex flex-col justify-between min-h-[400px]">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-medium tracking-[0.1em] uppercase text-secondary-dim mb-2 block">{t('centralIntake')}</span>
                <h2 className="text-2xl font-medium text-white">{t('projectCanvas')}</h2>
              </div>
              <CloudUpload className="text-secondary-dim" size={24} />
            </div>

            <div className="flex flex-col items-center justify-center space-y-8">
              <motion.div 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.9 }}
                className="w-24 h-24 rounded-full bg-surface-bright backdrop-blur-xl border border-outline-variant/20 flex items-center justify-center text-primary shadow-2xl group-hover:border-primary/30 transition-colors"
              >
                <Plus size={40} />
              </motion.div>
              <p className="text-on-surface-variant text-sm font-medium tracking-wide text-center">
                {t('dropFiles')} <br />
                <span className="text-[10px] opacity-40 uppercase tracking-widest mt-2 block">{t('maxSize')}</span>
              </p>
            </div>

            <div className="pt-8 border-t border-outline-variant/10">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-[10px] uppercase tracking-widest text-on-surface-variant">{t('systemReady')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Side Bento 1 */}
        <div className="md:col-span-4 bg-surface-container-high rounded-[1.5rem] p-8 flex flex-col justify-between transition-all duration-300 hover:bg-surface-bright border border-outline-variant/5">
          <div>
            <Sparkles className="text-primary mb-4" size={24} />
            <h3 className="text-lg font-medium text-white mb-2">{t('automations')}</h3>
            <p className="text-sm text-on-surface-variant leading-relaxed">{t('activeWorkflows')}</p>
          </div>
          <div className="mt-8 flex items-center justify-between group cursor-pointer">
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">{t('viewRules')}</span>
            <ArrowRight className="text-secondary-dim transition-transform group-hover:translate-x-1" size={16} />
          </div>
        </div>

        {/* Side Bento 2 */}
        <div className="md:col-span-4 bg-surface-container-low rounded-[1.5rem] p-8 transition-all duration-300 hover:bg-surface-container border border-outline-variant/5">
          <span className="text-[10px] font-medium tracking-[0.1em] uppercase text-secondary-dim mb-6 block">{t('storage')}</span>
          <div className="space-y-4">
            <div className="flex justify-between items-end">
              <span className="text-3xl font-light text-white">12.4<span className="text-sm text-on-surface-variant">GB</span></span>
              <span className="text-xs text-on-surface-variant">{t('of')} 50GB</span>
            </div>
            <div className="w-full h-1 bg-surface-container-highest rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '25%' }}
                className="h-full bg-primary" 
              />
            </div>
          </div>
        </div>

        {/* Wide Bento 3 */}
        <div className="md:col-span-8 bg-surface-container-high/40 backdrop-blur-xl rounded-[1.5rem] p-8 relative overflow-hidden transition-all duration-300 border border-outline-variant/10">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <History size={120} />
          </div>
          <h3 className="text-lg font-medium text-white mb-6">{t('recentRefinements')}</h3>
          <div className="space-y-4">
            {refinements.map((refinement) => (
              <RecentItem 
                key={refinement.id}
                icon={refinement.fileName.endsWith('.pdf') ? <FileText size={18} /> : <FileCode size={18} />} 
                name={refinement.fileName} 
                time={refinement.time === 'Just now' ? t('justNow') : refinement.time.replace('Refined', t('refined')).replace('ago', t('ago'))} 
                status={refinement.status} 
                onClick={() => onRefinementClick(refinement)}
              />
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function RecentItem({ icon, name, time, status, onClick }: { icon: React.ReactNode, name: string, time: string, status: string, onClick: () => void }) {
  return (
    <div 
      onClick={onClick}
      className="flex items-center justify-between p-4 bg-surface-container-low/50 rounded-xl border border-outline-variant/5 hover:bg-surface-container-high transition-colors cursor-pointer"
    >
      <div className="flex items-center gap-4">
        <div className="text-secondary-dim">{icon}</div>
        <div>
          <p className="text-sm font-medium text-on-surface">{name}</p>
          <p className="text-[10px] uppercase tracking-wider text-on-surface-variant">{time}</p>
        </div>
      </div>
      <span className={cn(
        "text-[10px] font-bold px-2 py-1 rounded",
        status === 'DONE' ? "bg-primary/10 text-primary" : "bg-surface-container-highest text-on-surface-variant"
      )}>
        {status}
      </span>
    </div>
  );
}
