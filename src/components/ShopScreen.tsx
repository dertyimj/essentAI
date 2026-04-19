import React from 'react';
import { motion } from 'motion/react';
import { Crown, Gift, Building2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { useLanguage } from '../services/i18n';
import { useAuth } from '../contexts/AuthContext';

export function ShopScreen({ onRequiresAuth }: { onRequiresAuth?: () => void }) {
  const { t } = useLanguage();
  const { user } = useAuth();

  const handleSelect = () => {
    if (!user && onRequiresAuth) {
      onRequiresAuth();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-12"
    >
      <section>
        <span className="text-on-surface-variant font-label text-[0.75rem] font-medium tracking-[0.15em] uppercase mb-3 block">{t('membership')}</span>
        <h2 className="text-3xl md:text-6xl font-semibold tracking-tight leading-tight text-white max-w-2xl">{t('elevateTitle')}</h2>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Freemium Tier */}
        <PricingCard 
          title={t('freemium')}
          description={t('freemiumDesc')}
          price={t('freemiumPrice')}
          priceSub={t('freemiumPriceSub')}
          icon={<Gift size={32} />}
          features={[
            { text: t('freemiumF1'), included: true },
            { text: t('freemiumF2'), included: true },
            { text: t('freemiumF3'), included: true }
          ]}
          variant="low"
          isCurrent={!!user}
          onSelect={handleSelect}
        />

        {/* Premium Tier */}
        <PricingCard 
          title={t('premium')}
          description={t('premiumDesc')}
          price={t('premiumPrice')}
          priceSub={t('premiumPriceSub')}
          icon={<Crown size={32} className="fill-primary" />}
          features={[
            { text: t('premiumF1'), included: true },
            { text: t('premiumF2'), included: true },
            { text: t('premiumF3'), included: true },
            { text: t('premiumF4'), included: true }
          ]}
          variant="high"
          popular
          onSelect={handleSelect}
        />

        {/* B2B Tier */}
        <PricingCard 
          title={t('b2b')}
          description={t('b2bDesc')}
          price={t('b2bPrice')}
          priceSub={t('b2bPriceSub')}
          icon={<Building2 size={32} />}
          features={[
            { text: t('b2bF1'), included: true },
            { text: t('b2bF2'), included: true },
            { text: t('b2bF3'), included: true }
          ]}
          variant="low"
          onSelect={handleSelect}
        />
      </div>
    </motion.div>
  );
}

function PricingCard({ title, description, price, priceSub, icon, features, variant, popular, isCurrent, onSelect }: any) {
  const { t } = useLanguage();
  return (
    <motion.div 
      initial={{ 
        backgroundColor: variant === 'high' ? "#1f2020" : "#131313" 
      }}
      whileHover={{ 
        scale: 1.05, 
        y: -10,
        backgroundColor: "#1a1a1a",
        transition: { type: "spring", stiffness: 500, damping: 15 }
      }}
      className={cn(
        "group relative flex flex-col p-8 rounded-[1.5rem] border glass-highlight",
        variant === 'high' 
          ? "border-outline-variant/10 shadow-2xl md:scale-105 z-10" 
          : "border-outline-variant/5"
      )}
    >
      {popular && (
        <div className="absolute top-0 right-0 p-4">
          <span className="px-3 py-1 bg-surface-container-highest text-on-surface rounded-full text-[10px] font-bold tracking-widest uppercase border border-outline-variant/20">{t('popular')}</span>
        </div>
      )}
      
      <div className="mb-8 flex items-center gap-4">
        <div className="text-secondary group-hover:text-primary transition-colors bg-surface-container-highest p-3 rounded-xl">
          {icon}
        </div>
        <div>
          <h3 className="text-xl font-semibold text-white">{title}</h3>
          <p className="text-on-surface-variant text-sm">{description}</p>
        </div>
      </div>

      <div className="mb-8 p-6 bg-surface-container-highest/50 rounded-2xl border border-outline-variant/5">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 mb-1">
          <span className={cn(
            "font-bold text-white leading-tight break-words", 
            price.length > 8 ? "text-2xl sm:text-3xl" : "text-4xl"
          )}>
            {price}
          </span>
          <span className="text-on-surface-variant text-sm font-medium opacity-70">
            {priceSub}
          </span>
        </div>
      </div>

      <div className="flex-1">
        <ul className="space-y-4 mb-10 text-sm text-on-surface-variant">
          {features.map((f: any, i: number) => (
            <li key={i} className="flex items-start gap-3">
              <span className="material-symbols-outlined text-[18px] text-primary shrink-0">check</span>
              <span className="leading-tight">{f.text}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-auto">
        <button 
          onClick={onSelect}
          disabled={isCurrent}
          className={cn(
            "w-full py-4 rounded-xl font-bold uppercase tracking-widest text-xs transition-all duration-300",
            isCurrent
              ? "bg-surface-container-highest/50 text-on-surface-variant cursor-default border border-outline-variant/10"
              : variant === 'high' 
                ? "bg-primary text-on-primary hover:bg-primary-dim shadow-lg shadow-primary/20" 
                : "bg-surface-container-highest text-white hover:bg-surface-bright border border-outline-variant/20"
          )}
        >
          {isCurrent ? t('current') : t('select')}
        </button>
      </div>
    </motion.div>
  );
}
