import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X, Sparkles, Navigation } from 'lucide-react';
import { cn } from '../lib/utils';

interface SearchModalProps {
  onSearch: (query: string) => void;
  onClose: () => void;
}

export default function SearchModal({ onSearch, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
      onClose();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-voyager-black/90 backdrop-blur-xl flex items-start justify-center pt-[15vh] p-6"
    >
      <div className="absolute inset-0" onClick={onClose} />
      
      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="w-full max-w-3xl glass rounded-3xl p-6 md:p-10 shadow-[0_0_50px_rgba(242,125,38,0.1)] relative"
      >
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 text-voyager-muted hover:text-voyager-text transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="flex items-center gap-3 mb-8">
          <div className="w-8 h-8 rounded-full bg-voyager-accent flex items-center justify-center shadow-[0_0_15px_rgba(0,242,255,0.4)]">
            <Sparkles className="w-4 h-4 text-voyager-black" />
          </div>
          <h2 className="text-xl font-display font-medium tracking-tight text-voyager-text">Intent-Aware Search</h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="relative group">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-voyager-muted group-focus-within:text-voyager-accent transition-colors" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Try "Solo trip in Japan" or "Beaches in Goa"'
              className="w-full bg-voyager-black border border-voyager-accent rounded-full px-16 py-5 md:py-6 text-lg md:text-2xl font-display focus:outline-none focus:ring-4 focus:ring-voyager-accent/20 transition-all placeholder:text-voyager-muted/20 text-voyager-text shadow-[0_0_40px_rgba(0,242,255,0.1)]"
            />
            <button 
              type="submit"
              className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2 bg-voyager-accent text-voyager-black px-4 md:px-6 py-2 md:py-3 rounded-full font-bold uppercase tracking-widest text-[10px] md:text-xs hover:shadow-[0_0_20px_rgba(0,242,255,0.4)] transition-all"
            >
              Go
            </button>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <span className="text-[10px] uppercase font-bold tracking-widest text-voyager-muted mr-2 flex items-center">Latent Suggestions</span>
            <SuggestionChip label="Budget trip in mountains" onClick={setQuery} />
            <SuggestionChip label="Peaceful cafes in Europe" onClick={setQuery} />
            <SuggestionChip label="Adventure" onClick={setQuery} />
          </div>
        </form>

        <div className="mt-12 p-6 rounded-2xl bg-voyager-accent/5 border border-voyager-accent/10 flex items-start gap-4">
           <Navigation className="w-5 h-5 text-voyager-accent shrink-0 mt-1" />
           <p className="text-sm text-voyager-muted leading-relaxed">
             Voyager Search doesn't just look for keywords. It understands your <span className="text-voyager-text font-bold">mood</span>, 
             <span className="text-voyager-text font-bold">budget</span>, and <span className="text-voyager-text font-bold">travel style</span>.
           </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

function SuggestionChip({ label, onClick }: { label: string, onClick: (v: string) => void }) {
  return (
    <button 
      onClick={() => onClick(label)}
      className="px-4 py-2 bg-voyager-surface-bright border border-voyager-border rounded-full text-[10px] font-bold uppercase tracking-widest hover:border-voyager-accent hover:text-voyager-accent transition-all text-voyager-muted"
    >
      {label}
    </button>
  );
}
