import React from 'react';
import { Menu, User, LogOut } from 'lucide-react';
import { cn } from '../lib/utils';
import { useLanguage } from '../services/i18n';
import { useAuth } from '../contexts/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: 'start' | 'shop' | 'profile';
  onTabChange: (tab: 'start' | 'shop' | 'profile') => void;
  onAvatarClick?: () => void;
}

export function Layout({ children, activeTab, onTabChange, onAvatarClick }: LayoutProps) {
  const { t } = useLanguage();
  const { user, login } = useAuth();

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Top Bar */}
      <nav className="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl border-b border-outline-variant/10">
        <div className="flex justify-between items-center px-6 h-16 max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-4">
            <button className="text-primary hover:text-white transition-colors active:scale-95">
              <Menu size={20} />
            </button>
            <span className="text-lg font-bold tracking-widest text-white uppercase font-headline">{t('essentai')}</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden md:flex gap-8 items-center">
              {['start', 'shop', 'profile'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => onTabChange(tab as any)}
                  className={cn(
                    "font-semibold tracking-[0.05em] uppercase text-sm transition-colors duration-300",
                    activeTab === tab ? "text-white" : "text-on-surface-variant hover:text-white"
                  )}
                >
                  {t(tab)}
                </button>
              ))}
            </div>
            
            {!user ? (
              <button 
                onClick={login}
                className="w-8 h-8 rounded-full bg-surface-container-highest flex items-center justify-center overflow-hidden border border-outline-variant/20 cursor-pointer hover:bg-surface-bright transition-colors"
              >
                <User size={16} className="text-on-surface-variant" />
              </button>
            ) : (
              <div className="flex items-center gap-4">
                <button 
                  onClick={onAvatarClick || (() => onTabChange('profile'))}
                  className="w-8 h-8 rounded-full overflow-hidden border-2 border-primary/20 cursor-pointer hover:border-primary/50 transition-colors"
                >
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt={user.nickname || user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-full h-full bg-surface-container-highest flex items-center justify-center">
                      <User size={16} className="text-white" />
                    </div>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 pt-24 pb-32 px-6 max-w-7xl mx-auto w-full">
        {children}
      </main>

      {/* Bottom Nav (Mobile) - Always show */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 w-full flex justify-between items-center px-2 pb-safe pt-4 bg-surface/90 backdrop-blur-2xl z-50 rounded-t-[2rem] border-t border-outline-variant/10 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] pb-8">
          <TabButton 
            active={activeTab === 'start'} 
            onClick={() => onTabChange('start')}
            icon="bolt"
            label={t('start')}
          />
          <TabButton 
            active={activeTab === 'shop'} 
            onClick={() => onTabChange('shop')}
            icon="shopping_bag"
            label={t('shop')}
          />
          <TabButton 
            active={activeTab === 'profile'} 
            onClick={() => onTabChange('profile')}
            icon="person"
            label={t('profile')}
          />
      </nav>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: string, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center flex-1 min-w-0 px-1 py-2 mx-1 transition-all duration-300 active:scale-90 rounded-2xl",
        active ? "text-white bg-surface-bright" : "text-on-surface-variant hover:text-white"
      )}
    >
      <span className="material-symbols-outlined shrink-0" style={{ fontVariationSettings: `'FILL' ${active ? 1 : 0}` }}>{icon}</span>
      <span className="text-[9px] xs:text-[10px] font-medium tracking-normal xs:tracking-wider uppercase mt-1 truncate w-full text-center px-1">{label}</span>
    </button>
  );
}
