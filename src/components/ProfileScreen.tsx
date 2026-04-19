import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Verified, Bolt, Share2, Timer, Award, Brain, Lightbulb, Settings, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { useLanguage } from '../services/i18n';
import { useAuth } from '../contexts/AuthContext';

interface ProfileScreenProps {
  onSettingsClick: () => void;
}

interface Metrics {
  totalRefinements: number;
  flashcardsGenerated: number;
  mindmapsGenerated: number;
  hoursSaved: number;
}

export function ProfileScreen({ onSettingsClick }: ProfileScreenProps) {
  const { t } = useLanguage();
  const { user, login } = useAuth();
  const [metrics, setMetrics] = useState<Metrics | null>(null);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const res = await fetch('/api/user/metrics', { credentials: 'include' });
        if (res.ok) {
          setMetrics(await res.json());
        }
      } catch (e) {
        console.error(e);
      }
    };
    if (user) fetchMetrics();
  }, [user]);

  const displayUser = user || {
    nickname: 'Guest User',
    name: 'Guest User',
    education_level: 'Student',
    avatar_url: ''
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="relative"
    >
      <div className={cn("space-y-12 transition-all", !user && "blur-md select-none pointer-events-none opacity-50")}>
        {/* Settings Button */}
        <button 
          onClick={onSettingsClick}
          className="absolute top-0 right-0 p-3 bg-surface-container-high rounded-2xl border border-outline-variant/10 text-on-surface-variant hover:text-white transition-all hover:scale-105 active:scale-95 z-10"
        >
          <Settings size={24} />
        </button>

        {/* Hero Profile */}
        <section className="flex flex-col md:flex-row items-center gap-8">
          <div className="relative">
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-2 border-outline-variant/20 p-1">
              <div className="w-full h-full rounded-full bg-surface-container-highest flex items-center justify-center overflow-hidden">
                <img 
                  src={displayUser.avatar_url || `https://ui-avatars.com/api/?name=${displayUser.nickname || displayUser.name}&background=random`} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
            <div className="absolute bottom-1 right-1 bg-primary text-on-primary p-2 rounded-full shadow-lg">
              <Verified size={16} />
            </div>
          </div>
          <div className="text-center md:text-left">
            <h1 className="text-3xl md:text-5xl font-semibold tracking-tight mb-2 text-on-surface">{displayUser.nickname || displayUser.name}</h1>
            <p className="text-on-surface-variant font-label uppercase tracking-[0.1em] text-xs">{displayUser.education_level || t('seniorArchitect')}</p>
            <div className="flex gap-4 mt-6 justify-center md:justify-start">
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-white">Level {(metrics?.totalRefinements || 0) + 1}</span>
                <span className="text-[10px] text-on-surface-variant uppercase tracking-widest">{t('expertiseTier')}</span>
              </div>
              <div className="w-px h-10 bg-outline-variant/30" />
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-white">Top 2%</span>
                <span className="text-[10px] text-on-surface-variant uppercase tracking-widest">{t('globalRank')}</span>
              </div>
            </div>
          </div>
        </section>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Knowledge Retained */}
        <div className="md:col-span-2 bg-surface-container-low rounded-[1.5rem] p-8 flex flex-col justify-between border border-outline-variant/5">
          <div>
            <Bolt className="text-secondary mb-4" size={24} />
            <h3 className="text-on-surface-variant font-label text-[10px] uppercase tracking-[0.15em] mb-1">{t('knowledgeRetained')}</h3>
            <p className="text-4xl font-semibold text-white">{t('cardsStudied')}: {metrics?.flashcardsGenerated || 0}</p>
          </div>
          <div className="mt-8">
            <div className="flex justify-between items-end mb-2">
              <span className="text-[10px] text-on-surface-variant uppercase tracking-widest">{t('monthlyGoal')}</span>
              <span className="text-xs text-primary">84%</span>
            </div>
            <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '84%' }}
                className="h-full bg-primary rounded-full" 
              />
            </div>
          </div>
        </div>

        {/* Neural Connections */}
        <div className="md:col-span-2 bg-surface-container-high/40 backdrop-blur-xl rounded-[1.5rem] p-8 flex flex-col justify-between border border-outline-variant/10 glass-accent">
          <div>
            <Share2 className="text-secondary mb-4" size={24} />
            <h3 className="text-on-surface-variant font-label text-[10px] uppercase tracking-[0.15em] mb-1">{t('neuralConnections')}</h3>
            <p className="text-4xl font-semibold text-white">{t('mindMapsCreated')}: {metrics?.mindmapsGenerated || 0}</p>
          </div>
          <div className="mt-8 flex gap-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-12 flex-1 bg-surface-container-highest/50 rounded-lg flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-secondary-dim opacity-40" />
              </div>
            ))}
          </div>
        </div>

        {/* Activity Pulse */}
        <div className="md:col-span-3 bg-surface-container-low rounded-[1.5rem] p-8 min-h-[300px] border border-outline-variant/5">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h3 className="text-on-surface-variant font-label text-[10px] uppercase tracking-[0.15em] mb-1">{t('cognitiveLoad')}</h3>
              <p className="text-xl font-medium text-white">{t('activityPulse')}</p>
            </div>
            <div className="px-3 py-1 bg-surface-container-highest rounded-full text-[10px] uppercase tracking-widest text-on-surface-variant">{t('last30Days')}</div>
          </div>
          <div className="flex-1 flex items-end gap-2 h-40">
            {[40, 65, 25, 90, 55, 75, 100].map((h, i) => (
              <div key={i} className="flex-1 bg-surface-container-highest/20 rounded-t-sm relative h-full">
                <motion.div 
                  initial={{ height: 0 }}
                  animate={{ height: `${h}%` }}
                  transition={{ delay: i * 0.1 }}
                  className="absolute bottom-0 w-full bg-primary/40 rounded-t-sm" 
                />
              </div>
            ))}
          </div>
        </div>

        {/* Focus Time */}
        <div className="md:col-span-1 bg-surface-container-high rounded-[1.5rem] p-8 flex flex-col justify-between border border-outline-variant/10">
          <div className="text-center flex flex-col items-center">
            <Timer className="text-primary mb-4" size={40} />
            <p className="text-3xl font-bold text-white">{metrics?.hoursSaved || 0}h</p>
            <p className="text-[10px] text-on-surface-variant uppercase tracking-widest mt-1">{t('deepWork')}</p>
          </div>
          <div className="mt-4 border-t border-outline-variant/20 pt-4">
            <div className="flex justify-between items-center text-[10px] text-on-surface-variant uppercase tracking-tighter">
              <span>{t('avgDay')}</span>
              <span className="text-on-surface">{(metrics?.hoursSaved || 0) > 0 ? '1.2h' : '0h'}</span>
            </div>
          </div>
        </div>

        {/* Milestones */}
        <div className="md:col-span-4 bg-surface-container-lowest border border-outline-variant/10 rounded-[1.5rem] p-8">
          <h3 className="text-on-surface-variant font-label text-[10px] uppercase tracking-[0.15em] mb-6">{t('milestonesReached')}</h3>
          <div className="flex flex-wrap gap-8 items-center justify-around">
            <Badge icon={<Award size={24} />} label="Early Adopter" active={true} />
            <Badge icon={<Bolt size={32} />} label="14 Day Streak" active={(metrics?.totalRefinements || 0) > 10} />
            <Badge icon={<Brain size={24} />} label="Synapse King" active={(metrics?.mindmapsGenerated || 0) > 5} />
            <Badge icon={<Lightbulb size={24} />} label="Idea Generator" active={(metrics?.flashcardsGenerated || 0) > 50} />
          </div>
        </div>
      </div>
      </div>

      {!user && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center p-4">
          <div className="bg-surface-container/80 backdrop-blur-3xl p-8 rounded-3xl border border-white/10 text-center max-w-sm glass-accent shadow-2xl">
            <h3 className="text-xl font-bold text-white mb-2">{t('loginToAccess')}</h3>
            <p className="text-sm text-on-surface-variant mb-6">{t('authNeededProfile')}</p>
            <button 
              onClick={login}
              className="w-full py-4 bg-white text-black rounded-xl font-bold uppercase tracking-widest hover:bg-gray-200 transition-colors flex items-center justify-center gap-3"
            >
              <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
              {t('loginGoogle')}
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}

function Badge({ icon, label, active }: { icon: React.ReactNode, label: string, active: boolean }) {
  return (
    <div className={cn(
      "flex flex-col items-center transition-all cursor-help",
      active ? "opacity-100" : "opacity-40 grayscale hover:opacity-100 hover:grayscale-0"
    )}>
      <div className={cn(
        "rounded-2xl flex items-center justify-center mb-2",
        active 
          ? "w-16 h-16 bg-primary/10 border border-primary/20 shadow-[0_0_20px_rgba(198,198,199,0.1)] text-primary" 
          : "w-14 h-14 bg-surface-container-high text-secondary-dim"
      )}>
        {icon}
      </div>
      <span className={cn(
        "text-[9px] uppercase tracking-widest",
        active ? "text-primary font-bold" : "text-on-surface-variant"
      )}>{label}</span>
    </div>
  );
}
