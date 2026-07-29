import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Flash() {
  const { flash, showFlash } = useAuth();

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => showFlash(null), 4200);
    return () => clearTimeout(t);
  }, [flash, showFlash]);

  return (
    <div className="fixed top-24 right-5 z-[2000] flex flex-col gap-3 pointer-events-none">
      <AnimatePresence>
        {flash?.message && (
          <motion.div
            key={flash.key}
            initial={{ opacity: 0, x: 60, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            className={`pointer-events-auto max-w-sm rounded-xl px-5 py-4 shadow-2xl border backdrop-blur-md text-sm font-medium flex items-start gap-3
              ${flash.type === 'error'
                ? 'bg-danger/15 border-danger/40 text-red-200'
                : 'bg-success/15 border-success/40 text-emerald-200'}`}
          >
            <i className={`fa-solid ${flash.type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check'} mt-0.5`} />
            <span>{flash.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
