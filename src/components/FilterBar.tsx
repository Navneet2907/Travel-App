import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Filter, X, Plane, Globe, DollarSign, Tag, Clock, MapPin, Accessibility, Dog, Baby, ShieldCheck } from 'lucide-react';
import { cn } from '../lib/utils';

interface FilterBarProps {
  filters: {
    travelType: 'national' | 'international' | 'both';
    maxBudget: number;
    activities: string[];
    specificNeeds: string[];
  };
  setFilters: (filters: any) => void;
  availableTags: string[];
}

export default function FilterBar({ filters, setFilters, availableTags }: FilterBarProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const toggleTag = (tag: string) => {
    const newActivities = filters.activities.includes(tag)
      ? filters.activities.filter(a => a !== tag)
      : [...filters.activities, tag];
    setFilters({ ...filters, activities: newActivities });
  };

  const toggleNeed = (need: string) => {
    const newNeeds = filters.specificNeeds.includes(need)
      ? filters.specificNeeds.filter(n => n !== need)
      : [...filters.specificNeeds, need];
    setFilters({ ...filters, specificNeeds: newNeeds });
  };

  const activeFiltersCount = 
    (filters.travelType !== 'both' ? 1 : 0) + 
    (filters.maxBudget < 2000000 ? 1 : 0) + 
    filters.activities.length +
    filters.specificNeeds.length;

  return (
    <div className="relative z-40 mb-8">
      <div className="flex items-center gap-4">
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "flex items-center gap-2 px-4 md:px-6 py-2.5 md:py-3 rounded-full border transition-all relative overflow-hidden group shadow-lg",
            isOpen ? "bg-voyager-accent text-voyager-black border-voyager-accent" : "bg-voyager-surface-bright border-voyager-border text-voyager-text hover:border-voyager-accent/50"
          )}
        >
          <Filter className={cn("w-3.5 h-3.5 md:w-4 md:h-4 transition-transform", isOpen && "rotate-180")} />
          <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest">Neural Sorting</span>
          {activeFiltersCount > 0 && (
            <span className="flex items-center justify-center w-5 h-5 bg-voyager-black text-voyager-accent text-[10px] rounded-full font-bold ml-2 shadow-lg">
              {activeFiltersCount}
            </span>
          )}
        </button>

        <div className="flex-1 flex gap-2 overflow-x-auto no-scrollbar py-2">
          {filters.activities.map(tag => (
            <motion.button
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              key={tag}
              onClick={() => toggleTag(tag)}
              className="flex items-center gap-2 px-4 py-2 bg-voyager-accent/10 border border-voyager-accent/30 text-voyager-accent rounded-full text-[10px] font-bold uppercase tracking-widest whitespace-nowrap hover:bg-voyager-accent/20 transition-all shrink-0"
            >
              <Tag className="w-3 h-3" />
              {tag}
              <X className="w-3 h-3 opacity-50" />
            </motion.button>
          ))}
          {activeFiltersCount > 0 && (
            <button 
              onClick={() => setFilters({ travelType: 'both', maxBudget: 2000000, activities: [], specificNeeds: [] })}
              className="text-[10px] uppercase font-bold tracking-widest text-voyager-muted hover:text-red-400 transition-colors px-4 py-2 shrink-0"
            >
              Clear Buffer
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="absolute top-full left-0 right-0 mt-4 glass p-6 md:p-8 rounded-3xl z-50 border border-voyager-accent/20 shadow-2xl overflow-hidden max-h-[80vh] overflow-y-auto custom-scrollbar"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
              {/* Travel Type */}
              <section>
                <div className="flex items-center gap-2 mb-6 text-voyager-accent">
                   <Globe className="w-4 h-4" />
                   <h4 className="text-[10px] uppercase font-bold tracking-[0.2em]">Geographic Dimension</h4>
                </div>
                <div className="flex flex-col gap-2">
                  {[
                    { id: 'both', label: 'Multiverse (Both)', icon: Globe },
                    { id: 'national', label: 'National (India)', icon: MapPin },
                    { id: 'international', label: 'Off-World (International)', icon: Plane },
                  ].map((type) => (
                    <button
                      key={type.id}
                      onClick={() => setFilters({ ...filters, travelType: type.id })}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-xl border transition-all text-xs font-bold uppercase tracking-widest",
                        filters.travelType === type.id 
                          ? "bg-voyager-accent/20 border-voyager-accent text-voyager-accent shadow-lg shadow-voyager-accent/10" 
                          : "bg-voyager-black/40 border-voyager-border text-voyager-muted hover:border-voyager-accent/30 hover:bg-white/5"
                      )}
                    >
                      <type.icon className="w-4 h-4" />
                      {type.label}
                    </button>
                  ))}
                </div>
              </section>

              {/* Special Needs */}
              <section>
                <div className="flex items-center gap-2 mb-6 text-orange-400">
                   <ShieldCheck className="w-4 h-4" />
                   <h4 className="text-[10px] uppercase font-bold tracking-[0.2em]">Specialized Protocols</h4>
                </div>
                <div className="flex flex-col gap-2">
                  {[
                    { id: 'pet-friendly', label: 'Pet-Friendly', icon: Dog },
                    { id: 'accessibility', label: 'Accessibility', icon: Accessibility },
                    { id: 'family-with-toddlers', label: 'Toddler-Ready', icon: Baby },
                    { id: 'senior-friendly', label: 'Senior-Friendly', icon: ShieldCheck },
                  ].map((need) => (
                    <button
                      key={need.id}
                      onClick={() => toggleNeed(need.id)}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-xl border transition-all text-xs font-bold uppercase tracking-widest",
                        filters.specificNeeds.includes(need.id) 
                          ? "bg-orange-400/20 border-orange-400 text-orange-400 shadow-lg shadow-orange-400/10" 
                          : "bg-voyager-black/40 border-voyager-border text-voyager-muted hover:border-orange-400/30 hover:bg-white/5"
                      )}
                    >
                      <need.icon className="w-4 h-4" />
                      {need.label}
                    </button>
                  ))}
                </div>
              </section>

              {/* Budget Range */}
              <section>
                <div className="flex items-center gap-2 mb-6 text-purple-400">
                   <DollarSign className="w-4 h-4" />
                   <h4 className="text-[10px] uppercase font-bold tracking-[0.2em]">Liquidity Threshold</h4>
                </div>
                <div className="space-y-6">
                  <div className="flex justify-between items-center text-xs font-bold font-mono text-voyager-muted uppercase tracking-widest">
                    <span>Buffer Floor</span>
                    <span className="text-voyager-accent text-lg">₹{(filters.maxBudget / 1000).toFixed(0)}k</span>
                  </div>
                  <input 
                    type="range"
                    min="10000"
                    max="2000000"
                    step="10000"
                    value={filters.maxBudget}
                    onChange={(e) => setFilters({ ...filters, maxBudget: parseInt(e.target.value) })}
                    className="w-full h-1 bg-voyager-border rounded-lg appearance-none cursor-pointer accent-voyager-accent"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { l: 'Value', v: 100000 },
                      { l: 'Mid-Tier', v: 500000 },
                      { l: 'Unlimited', v: 2000000 },
                    ].map(b => (
                      <button
                        key={b.l}
                        onClick={() => setFilters({ ...filters, maxBudget: b.v })}
                        className={cn(
                          "px-2 py-2 border rounded-lg text-[9px] font-bold uppercase tracking-widest transition-all",
                          filters.maxBudget === b.v ? "bg-purple-500/20 border-purple-400 text-purple-400" : "bg-voyager-black/40 border-voyager-border text-voyager-muted hover:border-purple-400/30"
                        )}
                      >
                        {b.l}
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              {/* Activity Tags */}
              <section className="md:col-span-1">
                <div className="flex items-center gap-2 mb-6 text-green-400">
                   <Tag className="w-4 h-4" />
                   <h4 className="text-[10px] uppercase font-bold tracking-[0.2em]">Neural Intersections</h4>
                </div>
                <div className="flex flex-wrap gap-2 max-h-[180px] overflow-y-auto pr-2 custom-scrollbar">
                  {availableTags.map(tag => (
                    <button
                      key={tag}
                      onClick={() => toggleTag(tag)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg border text-[9px] font-bold uppercase tracking-widest transition-all whitespace-nowrap",
                        filters.activities.includes(tag)
                          ? "bg-green-400/20 border-green-400 text-green-400"
                          : "bg-voyager-black/40 border-voyager-border text-voyager-muted hover:border-green-400/30 hover:bg-white/5"
                      )}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </section>
            </div>

            <div className="mt-8 pt-6 border-t border-voyager-accent/10 flex items-center justify-between">
               <p className="text-[10px] text-voyager-muted uppercase tracking-[0.2em] font-bold">Sorting via Voyager Intent Graph (v3.2)</p>
               <button 
                 onClick={() => setIsOpen(false)}
                 className="px-8 py-3 bg-voyager-accent text-voyager-black rounded-full font-bold uppercase tracking-widest text-xs shadow-xl shadow-voyager-accent/20 hover:scale-105 active:scale-95 transition-all"
               >
                 Initialize Synthesis
               </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
