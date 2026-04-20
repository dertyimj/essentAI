import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, ArrowRight, Loader2, X, LogOut, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../services/i18n';

interface ProfileSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  isEditMode?: boolean;
}

export function ProfileSetupModal({ isOpen, onClose, isEditMode = false }: ProfileSetupModalProps) {
  const { user, refreshUser, logout } = useAuth();
  const { t } = useLanguage();
  
  const [nickname, setNickname] = useState(user?.nickname || user?.name || '');
  const [educationLevel, setEducationLevel] = useState(user?.education_level || '');
  const [isLoading, setIsLoading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state with user data when modal opens
  useEffect(() => {
    if (isOpen && user) {
      setNickname(user.nickname || user.name || '');
      setEducationLevel(user.education_level || '');
      setAvatarUrl(user.avatar_url || '');
    }
  }, [isOpen, user]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 256;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_SIZE) {
            height *= MAX_SIZE / width;
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width *= MAX_SIZE / height;
            height = MAX_SIZE;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        setAvatarUrl(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname || !educationLevel) return;
    
    setIsLoading(true);
    try {
      await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          nickname,
          education_level: educationLevel,
          avatar_url: avatarUrl
        })
      });
      await refreshUser();
      onClose();
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={isEditMode ? onClose : undefined}
            className="absolute inset-0 bg-black/80 backdrop-blur-xl"
          />

          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-[#1a1a1b] w-full max-w-[420px] max-h-[90vh] rounded-[2.5rem] flex flex-col border border-white/10 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.8)] overflow-hidden"
          >
          {/* Edge highlights for depth as per design guidelines */}
          <div className="absolute inset-0 rounded-[2.5rem] border border-white/5 pointer-events-none" />
          
          <div className="overflow-y-auto p-8 sm:p-10 custom-scrollbar">
            {isEditMode && (
              <button 
                onClick={onClose}
                className="absolute top-6 right-6 p-2 text-on-surface-variant hover:text-white transition-all rounded-full hover:bg-white/10 z-20"
              >
                <X size={22} />
              </button>
            )}

            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">
                {isEditMode ? t('editProfile') : t('welcomeOnboard')}
              </h2>
              <p className="text-on-surface-variant text-sm px-2 leading-relaxed opacity-80">
                {isEditMode ? t('editProfileDesc') : t('setupProfileDesc')}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="flex flex-col items-center justify-center">
                <div 
                  className="relative w-32 h-32 rounded-full bg-surface-container-highest border-2 border-white/5 flex items-center justify-center overflow-hidden cursor-pointer group shadow-[0_0_30px_rgba(0,0,0,0.3)] mb-4 transition-transform hover:scale-105"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover group-hover:opacity-40 transition-all duration-500 transform group-hover:scale-110" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center">
                      <Camera size={36} className="text-white/60 group-hover:scale-110 transition-transform" />
                    </div>
                  )}
                  <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 bg-black/50">
                    <Camera size={28} className="text-white" />
                  </div>
                </div>
                <button 
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-[11px] text-primary font-bold uppercase tracking-[0.25em] hover:text-white transition-colors py-2 px-4 rounded-full hover:bg-white/5"
                >
                  {t('changePhoto')}
                </button>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  ref={fileInputRef} 
                  onChange={handleFileChange}
                />
              </div>

              <div className="space-y-6">
                <div className="group">
                  <label className="block text-[11px] font-bold uppercase tracking-[0.2em] text-primary/80 mb-2 ml-1 transition-colors group-focus-within:text-primary">
                    {t('nicknameLabel')}
                  </label>
                  <input 
                    type="text" 
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    className="w-full bg-[#242426] border border-white/5 rounded-2xl px-6 py-4.5 text-white text-base focus:outline-none focus:border-primary/50 focus:bg-[#2c2c2e] transition-all shadow-inner"
                    placeholder={t('nicknamePlaceholder')}
                    required
                  />
                </div>

                <div className="group">
                  <label className="block text-[11px] font-bold uppercase tracking-[0.2em] text-primary/80 mb-2 ml-1 transition-colors group-focus-within:text-primary">
                    {t('educationLabel')}
                  </label>
                  <input 
                    type="text" 
                    value={educationLevel}
                    onChange={(e) => setEducationLevel(e.target.value)}
                    className="w-full bg-[#242426] border border-white/5 rounded-2xl px-6 py-4.5 text-white text-base focus:outline-none focus:border-primary/50 focus:bg-[#2c2c2e] transition-all shadow-inner"
                    placeholder={t('educationPlaceholder')}
                    required
                  />
                </div>
              </div>

              <div className="pt-4 space-y-4">
                <button 
                  type="submit" 
                  disabled={!nickname || !educationLevel || isLoading}
                  className="w-full bg-white text-[#1a1a1b] py-5 rounded-2xl font-bold tracking-[0.1em] uppercase text-xs flex items-center justify-center gap-3 hover:bg-primary transition-all duration-300 shadow-xl disabled:opacity-30 disabled:grayscale transform active:scale-[0.98]"
                >
                  {isLoading ? <Loader2 size={20} className="animate-spin" /> : (
                    <>
                      {isEditMode ? t('updateProfile') : t('saveProfile')} 
                      {!isEditMode && <ArrowRight size={20} />}
                    </>
                  )}
                </button>

                {isEditMode && (
                  <button 
                    type="button"
                    onClick={handleLogout}
                    className="w-full py-4 rounded-2xl font-bold tracking-[0.1em] uppercase text-[11px] flex items-center justify-center gap-2 text-on-surface-variant/60 hover:text-destructive transition-all duration-300 hover:bg-destructive/10"
                  >
                    <LogOut size={16} />
                    {t('logout')}
                  </button>
                )}
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
  );
}
