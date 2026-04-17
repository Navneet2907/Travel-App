import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogIn, Globe, ShieldCheck, Sparkles, X, Chrome } from 'lucide-react';
import { cn } from '../lib/utils';

interface LoginModalProps {
  onLogin: (user: { name: string; email: string; photoURL?: string; isGuest?: boolean }) => void;
  onCancel?: () => void;
}

export default function LoginModal({ onLogin, onCancel }: LoginModalProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [isSimulating, setIsSimulating] = useState<{ type: 'login' | 'signup' | null }>({ type: null });

  const handleSimulateGoogle = () => {
    setIsSimulating({ type: 'signup' });
    // Simulate neural handshake
    setTimeout(() => {
      onLogin({
        name: 'Navneet Khajuria',
        email: 'khajurianavneet@gmail.com',
        photoURL: 'https://picsum.photos/seed/user-avatar/100/100',
        isGuest: false
      });
      setIsSimulating({ type: null });
      setIsOpen(false);
    }, 1500);
  };

  const handleGuestLogin = () => {
    onLogin({
      name: 'Guest Traveler',
      email: '',
      isGuest: true
    });
    setIsOpen(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#050505]/80 backdrop-blur-3xl"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            className="relative w-full max-w-lg bg-voyager-black/40 border border-white/10 rounded-[3rem] shadow-[0_30px_60px_rgba(0,0,0,0.5)] p-10 md:p-16 overflow-hidden backdrop-blur-2xl"
          >
            {onCancel && (
              <button 
                onClick={onCancel}
                className="absolute top-8 right-8 z-50 p-2 text-voyager-muted hover:text-white bg-white/5 rounded-full border border-white/10 transition-colors"
                title="Go Back"
              >
                <X className="w-5 h-5" />
              </button>
            )}
            
            {/* Atmospheric Backgrounds */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-30">
               <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-voyager-accent/20 rounded-full blur-[100px]" />
               <div className="absolute bottom-[-20%] right-[-20%] w-[80%] h-[80%] bg-purple-500/20 rounded-full blur-[100px]" />
            </div>

            <div className="relative z-10 text-center">
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="w-20 h-20 bg-voyager-accent/5 border border-voyager-accent/20 rounded-3xl flex items-center justify-center mx-auto mb-10 shadow-[inset_0_0_20px_rgba(0,242,255,0.1)]"
              >
                <Sparkles className="w-10 h-10 text-voyager-accent" />
              </motion.div>

              <motion.h2 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-4xl md:text-5xl font-display font-medium mb-6 tracking-tight leading-[0.9]"
              >
                Welcome to<br />
                <span className="text-voyager-accent">Voyager AI</span>
              </motion.h2>
              
              <motion.p 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-voyager-muted text-sm mb-12 leading-relaxed max-w-sm mx-auto"
              >
                Synchronize your neural graph for precision dreaming and hyper-personalized discovery.
              </motion.p>

              <div className="space-y-4">
                <motion.button 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  onClick={handleSimulateGoogle}
                  disabled={!!isSimulating.type}
                  className={cn(
                    "w-full group relative flex items-center justify-center gap-4 py-5 bg-white text-black rounded-2xl font-bold uppercase tracking-[0.2em] text-[10px] md:text-xs transition-all hover:scale-[1.02] active:scale-[0.98] hover:shadow-[0_0_40px_rgba(255,255,255,0.4)] disabled:opacity-70 overflow-hidden",
                    isSimulating.type === 'signup' && "animate-pulse"
                  )}
                >
                  {isSimulating.type === 'signup' ? (
                    <div className="flex items-center gap-3">
                       <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                       <span>Establishing Link...</span>
                    </div>
                  ) : (
                    <>
                       <div className="p-1.5 bg-voyager-black rounded-lg group-hover:bg-voyager-accent transition-colors">
                          <Chrome className="w-4 h-4 text-white group-hover:text-voyager-black transition-colors" />
                       </div>
                       <span className="relative z-10">Sign-Up with Google</span>
                    </>
                  )}
                  <div className="absolute top-1 right-2 px-1.5 py-0.5 bg-voyager-accent text-voyager-black text-[8px] font-black rounded-md rotate-3 shadow-lg">
                    RECOMMENDED
                  </div>
                </motion.button>

                <motion.div 
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                   transition={{ delay: 0.6 }}
                   className="flex items-center gap-4 py-4"
                >
                  <div className="h-[1px] flex-1 bg-white/5" />
                  <span className="text-[9px] uppercase font-bold tracking-[0.3em] text-voyager-muted/40">Alternative sector</span>
                  <div className="h-[1px] flex-1 bg-white/5" />
                </motion.div>

                <motion.button 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 }}
                  onClick={handleGuestLogin}
                  className="w-full py-4 text-voyager-muted hover:text-voyager-accent text-[10px] uppercase font-bold tracking-widest transition-colors flex items-center justify-center gap-2 group"
                >
                   <Globe className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
                   Continue as Guest
                </motion.button>
              </div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="mt-16 grid grid-cols-2 gap-8"
              >
                 <div className="text-left">
                    <div className="flex items-center gap-2 mb-2">
                       <ShieldCheck className="w-4 h-4 text-voyager-accent" />
                       <span className="text-[10px] uppercase font-bold tracking-widest text-voyager-accent">Trusted</span>
                    </div>
                    <p className="text-[9px] text-voyager-muted leading-relaxed">Secure OAuth 2.0 neural handshake protocols.</p>
                 </div>
                 <div className="text-left">
                    <div className="flex items-center gap-2 mb-2">
                       <Sparkles className="w-4 h-4 text-voyager-accent" />
                       <span className="text-[10px] uppercase font-bold tracking-widest text-voyager-accent">Precision</span>
                    </div>
                    <p className="text-[9px] text-voyager-muted leading-relaxed">Persistent intent graph for superior accuracy.</p>
                 </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
