import { motion } from 'motion/react';
import { Search } from 'lucide-react';
import { Destination } from '../types';
import DiscoveryCard from './DiscoveryCard';
import { SkeletonCard } from './SkeletonCard';

export default function DiscoveryFeed({ destinations, loading, onSelect }: any) {
  if (loading && destinations.length === 0) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-12">
        {[1, 2, 3, 4, 5, 6].map(i => <SkeletonCard key={i} />)}
      </div>
    );
  }

  if (!loading && destinations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-16 h-16 bg-voyager-surface-bright rounded-full flex items-center justify-center mb-6 border border-voyager-border">
           <Search className="w-6 h-6 text-voyager-muted" />
        </div>
        <h3 className="text-xl font-display font-medium mb-2">No Matching Vectors</h3>
        <p className="text-voyager-muted max-w-xs mx-auto text-sm">
          The intent graph couldn't find destinations matching these specific parameters. Try widening your search radius.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-16 pb-24">
      {/* Personalized Mix */}
      <section>
        <div className="flex items-center justify-between mb-4 md:mb-8">
          <div>
            <p className="text-[8px] md:text-[10px] uppercase font-bold tracking-[0.2em] text-voyager-muted mb-1 md:mb-2">Mood Analysis Cache</p>
            <h2 className="text-2xl md:text-3xl font-display font-medium text-white">Predicted Destinations</h2>
          </div>
          <div className="hidden md:flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-voyager-accent bg-voyager-accent/10 px-3 py-1 rounded-full border border-voyager-accent/20">70% PERSONALIZED</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {destinations.slice(0, 3).map((dest, idx) => (
            <DiscoveryCard 
              key={dest.id} 
              destination={dest} 
              index={idx} 
              onClick={() => onSelect(dest)}
            />
          ))}
        </div>
      </section>

      {/* Exploratory Suggestions */}
      <section>
        <div className="flex items-center justify-between mb-4 md:mb-8">
          <div>
            <p className="text-[8px] md:text-[10px] uppercase font-bold tracking-[0.2em] text-voyager-muted mb-1 md:mb-2">Latent Space Exploration</p>
            <h2 className="text-2xl md:text-3xl font-display font-medium text-white">Entropy Suggestions</h2>
          </div>
          <div className="hidden md:flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-voyager-muted bg-white/5 px-3 py-1 rounded-full border border-voyager-border">30% EXPLORATORY</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {destinations.slice(3).map((dest, idx) => (
            <DiscoveryCard 
              key={dest.id} 
              destination={dest} 
              index={idx + 3} 
              onClick={() => onSelect(dest)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
