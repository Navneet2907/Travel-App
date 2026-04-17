import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'motion/react';
import { X, Heart, Info, Clock, MapPin, Sparkles, Calendar, ChevronRight, LayoutGrid, Layers, Plane, Hotel, Navigation, Coffee, Search, Map as MapIcon, Accessibility, Dog, Baby, ShieldCheck } from 'lucide-react';
import { Destination, UserInteraction } from '../types';
import { cn, formatCurrency } from '../lib/utils';

interface DiscoveryDeckProps {
  destinations: Destination[];
  onSwipe: (destinationId: string, action: 'like' | 'skip' | 'dwell', dwellTime: number) => void;
  onSelect: (destination: Destination) => void;
}

export default function DiscoveryDeck({ destinations, onSwipe, onSelect }: DiscoveryDeckProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());
  const [layoutMode, setLayoutMode] = useState<'stack' | 'multiverse'>('multiverse');

  const handleSwipeComplete = (action: 'like' | 'skip') => {
    const dwellTime = Date.now() - startTime;
    const dest = destinations[currentIndex];
    onSwipe(dest.id, action, dwellTime);
    
    setStartTime(Date.now());
    setCurrentIndex(prev => prev + 1);
  };

  const currentDest = destinations[currentIndex];
  const nextDest = destinations[currentIndex + 1];

  if (!destinations.length) {
    return (
      <div className="flex flex-col items-center justify-center p-8 md:p-12 text-center min-h-[50vh]">
        <div className="w-16 h-16 bg-voyager-surface-bright rounded-full flex items-center justify-center mb-6 border border-voyager-border animate-float">
           <Search className="w-6 h-6 text-voyager-muted" />
        </div>
        <h3 className="text-xl font-display font-medium mb-4">No Matching Vectors</h3>
        <p className="text-voyager-muted max-w-xs mx-auto mb-8 text-sm">
          The engine is out of valid destinations matching your current filter set.
        </p>
      </div>
    );
  }

  if (currentIndex >= destinations.length) {
    return (
      <div className="flex flex-col items-center justify-center p-8 md:p-12 text-center min-h-[50vh]">
        <div className="w-16 h-16 bg-voyager-surface-bright rounded-full flex items-center justify-center mb-6 border border-voyager-border animate-float">
           <Sparkles className="w-8 h-8 text-voyager-accent" />
        </div>
        <h3 className="text-2xl font-display font-medium mb-4">Neural Buffer Exhausted</h3>
        <p className="text-voyager-muted max-w-xs mx-auto mb-8 text-sm">
          The engine is synthesizing new destination vectors in your price quadrant.
        </p>
        <button 
          onClick={() => window.location.reload()}
          className="px-8 py-4 bg-voyager-accent text-voyager-black rounded-full font-bold uppercase tracking-widest text-xs hover:shadow-[0_0_20px_rgba(0,242,255,0.4)] transition-all"
        >
          Re-initialize Link
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center w-full">
      {/* Mode Toggle */}
      <div className="flex bg-voyager-surface-bright border border-voyager-border rounded-full p-1 mb-12">
        <button 
          onClick={() => setLayoutMode('multiverse')}
          className={cn(
            "flex items-center gap-2 px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all",
            layoutMode === 'multiverse' ? "bg-voyager-accent text-voyager-black shadow-lg" : "text-voyager-muted"
          )}
        >
          <LayoutGrid className="w-3 h-3" /> Multiverse
        </button>
        <button 
          onClick={() => setLayoutMode('stack')}
          className={cn(
            "flex items-center gap-2 px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all",
            layoutMode === 'stack' ? "bg-voyager-accent text-voyager-black shadow-lg" : "text-voyager-muted"
          )}
        >
          <Layers className="w-3 h-3" /> Swipe stack
        </button>
      </div>

      <div className="w-full relative min-h-[500px] mb-20 lg:mb-0">
        <AnimatePresence mode="wait">
          {layoutMode === 'multiverse' ? (
            <motion.div 
              key="grid"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6 md:gap-8 px-4 w-full"
            >
              {destinations.slice(currentIndex, currentIndex + 3).map((dest, idx) => (
                <div key={dest.id} className="aspect-[3/4.2] relative perspective-1000 w-full max-w-[400px] mx-auto">
                  <motion.div
                    initial={{ opacity: 0, y: 20, rotateX: 20 }}
                    animate={{ opacity: 1, y: 0, rotateX: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="h-full"
                  >
                    <TiltedCard destination={dest} onSelect={() => onSelect(dest)} />
                  </motion.div>
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div 
              key="stack"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative w-full max-w-md mx-auto aspect-[3/4] perspective-1000"
            >
              {nextDest && (
                <div key={nextDest.id} className="absolute inset-0 z-0">
                   <TiltedCard destination={nextDest} isBackCard />
                </div>
              )}
              
              <SwipeableCard 
                key={currentDest.id}
                destination={currentDest}
                onSwipe={handleSwipeComplete}
                onSelect={() => onSelect(currentDest)}
              />

              <div className="absolute -bottom-24 left-0 right-0 flex justify-center gap-6">
                <ActionButton 
                   icon={X} 
                   color="text-red-400" 
                   bgColor="bg-red-400/10" 
                   borderColor="border-red-400/20"
                   onClick={() => handleSwipeComplete('skip')}
                />
                <ActionButton 
                   icon={Info} 
                   color="text-voyager-muted" 
                   bgColor="bg-white/5" 
                   borderColor="border-voyager-border"
                   onClick={() => onSelect(currentDest)}
                />
                <ActionButton 
                   icon={Heart} 
                   color="text-voyager-accent" 
                   bgColor="bg-voyager-accent/10" 
                   borderColor="border-voyager-accent/20"
                   onClick={() => handleSwipeComplete('like')}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function TiltedCard({ destination, isBackCard, onSelect }: any) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const [isHovered, setIsHovered] = React.useState(false);
  const [showMap, setShowMap] = React.useState(false);
  const [showWhy, setShowWhy] = React.useState(false);

  const rotateX = useSpring(useTransform(y, [-100, 100], [15, -15]), { stiffness: 300, damping: 30 });
  const rotateY = useSpring(useTransform(x, [-100, 100], [-15, 15]), { stiffness: 300, damping: 30 });
  
  // Parallax transforms
  const imageX = useSpring(useTransform(x, [-100, 100], [-20, 20]), { stiffness: 300, damping: 40 });
  const imageY = useSpring(useTransform(y, [-100, 100], [-20, 20]), { stiffness: 300, damping: 40 });
  
  // Drift for neural elements (deeper parallax)
  const driftX = useSpring(useTransform(x, [-100, 100], [-40, 40]), { stiffness: 200, damping: 50 });
  const driftY = useSpring(useTransform(y, [-100, 100], [-40, 40]), { stiffness: 200, damping: 50 });
  
  const zoomScale = useSpring(isHovered ? 1.35 : 1.2, { stiffness: 200, damping: 25 });

  // Glare effect
  const glareX = useSpring(mouseX, { stiffness: 300, damping: 30 });
  const glareY = useSpring(mouseY, { stiffness: 300, damping: 30 });
  const glareOpacity = useSpring(useTransform(x, [-100, 0, 100], [0.3, 0, 0.3]), { stiffness: 300, damping: 30 });

  // Floating Labels parallax (Moved to top level to avoid hook order violations)
  const labelX = useTransform(x, [-100, 100], [60, -60]);
  const labelY = useTransform(y, [-100, 100], [60, -60]);

  function handleMouseMove(event: React.MouseEvent<HTMLDivElement>) {
    if (isBackCard) return;
    setIsHovered(true);
    const rect = event.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mX = event.clientX - rect.left;
    const mY = event.clientY - rect.top;
    
    const xPct = (mX / width - 0.5) * 200;
    const yPct = (mY / height - 0.5) * 200;
    
    x.set(xPct);
    y.set(yPct);
    mouseX.set(mX);
    mouseY.set(mY);
  }

  function handleMouseLeave() {
    setIsHovered(false);
    x.set(0);
    y.set(0);
    mouseX.set(0);
    mouseY.set(0);
  }

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX: isBackCard ? 0 : rotateX,
        rotateY: isBackCard ? 0 : rotateY,
        transformStyle: "preserve-3d",
      }}
      className={cn(
        "w-full h-full rounded-[2.5rem] overflow-hidden border border-voyager-border relative select-none group transition-all duration-500",
        isBackCard ? "scale-95 translate-y-4 opacity-50 blur-[2px]" : "bg-voyager-surface-bright shadow-2xl hover:shadow-voyager-accent/20"
      )}
    >
      {/* Dynamic Glare */}
      {!isBackCard && (
        <motion.div 
          style={{
            left: glareX,
            top: glareY,
            opacity: glareOpacity,
            background: "radial-gradient(circle, rgba(255,255,255,0.4) 0%, transparent 60%)",
            translateX: "-50%",
            translateY: "-50%",
          }}
          className="absolute w-full h-full pointer-events-none z-30 blur-3xl"
        />
      )}

      {/* Map Preview Interface (Discovery Deck Sync) */}
      {!isBackCard && (
        <motion.div 
          style={{ transform: "translateZ(110px)" }}
          className="absolute top-6 right-6 z-50 pointer-events-auto"
        >
          <motion.div
            animate={{
              width: showMap ? 180 : 40,
              height: showMap ? 180 : 40,
              borderRadius: showMap ? "20px" : "100%",
            }}
            onMouseEnter={() => setShowMap(true)}
            onMouseLeave={() => setShowMap(false)}
            onClick={(e) => {
              e.stopPropagation();
            }}
            className="relative bg-voyager-black/80 border border-voyager-accent/40 backdrop-blur-xl overflow-hidden shadow-2xl transition-all duration-500 hover:border-voyager-accent group/map"
          >
            <div className="absolute inset-0 flex items-center justify-center">
              {showMap ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="w-full h-full p-2"
                >
                  <div className="w-full h-full rounded-xl overflow-hidden relative">
                    <img 
                      src={`https://picsum.photos/seed/${destination.name}-topo/200/200?grayscale`}
                      alt="Regional Topography"
                      className="w-full h-full object-cover opacity-50 contrast-125"
                    />
                    <div className="absolute inset-0 grid grid-cols-4 grid-rows-4 pointer-events-none">
                      {Array.from({ length: 16 }).map((_, i) => (
                        <div key={i} className="border-[0.5px] border-voyager-accent/10" />
                      ))}
                    </div>
                    <motion.div 
                      animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-voyager-accent rounded-full blur-[2px]" 
                    />
                    <div className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded bg-voyager-black/80 border border-voyager-accent/20 text-[6px] text-voyager-accent font-mono uppercase tracking-widest">
                      V-LOC: {destination.country.slice(0, 3)}
                    </div>
                  </div>
                </motion.div>
              ) : (
                <MapIcon className="w-5 h-5 text-voyager-accent group-hover/map:scale-110 transition-transform" />
              )}
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Image with Parallax */}
      <motion.div 
        style={{ 
          x: isBackCard ? 0 : imageX, 
          y: isBackCard ? 0 : imageY,
          scale: zoomScale
        }}
        className="absolute inset-0 transition-opacity duration-700"
      >
        <img 
          src={destination.imageUrl} 
          alt={destination.name} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-80"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent shadow-inner" />
      </motion.div>

      {/* Atmospheric Neural Grid (Reactive 3D) */}
      {!isBackCard && (
        <motion.div
          style={{
            x: driftX,
            y: driftY,
            opacity: isHovered ? 0.3 : 0.05,
            transform: "translateZ(30px)",
          }}
          className="absolute inset-0 pointer-events-none z-20 transition-opacity duration-500"
        >
          <div className="w-full h-full opacity-10" style={{ backgroundImage: 'radial-gradient(circle, #00f2ff 1.5px, transparent 1.5px)', backgroundSize: '32px 32px' }} />
          <div className="absolute inset-0 bg-gradient-to-br from-voyager-accent/5 to-transparent" />
        </motion.div>
      )}

      {/* Floating Tactical Labels (Z-drift) */}
      {!isBackCard && isHovered && (
        <motion.div
          style={{
            x: labelX,
            y: labelY,
            transform: "translateZ(140px)",
          }}
          className="absolute inset-0 pointer-events-none z-50 flex flex-col items-center justify-center gap-2"
        >
          <div className="text-[7px] font-mono text-voyager-accent/40 uppercase tracking-[0.6em] flex flex-col items-center gap-1 bg-voyager-black/20 backdrop-blur-sm p-4 rounded-2xl border border-voyager-accent/5">
            <div className="flex gap-6">
               <span>P-VEC: [{Math.abs(Math.round(destination.estimatedBudget))} / {destination.intentScore || 96}]</span>
            </div>
            <div className="w-32 h-[0.5px] bg-voyager-accent/10" />
            <div className="flex gap-2 items-center">
              <div className="w-1 h-1 rounded-full bg-voyager-accent animate-ping" />
              <span>NEURAL LINK: SYNCHRONIZED</span>
            </div>
          </div>
        </motion.div>
      )}
      
      {/* 3D Content Layers */}
      <div 
        style={{ transform: "translateZ(50px)" }}
        className="absolute bottom-0 left-0 right-0 p-4 md:p-8 pt-10 md:pt-20 pointer-events-none"
      >
        <motion.div 
          style={{ transform: "translateZ(80px)" }}
          className="flex flex-wrap items-center gap-2 mb-3 md:mb-4"
        >
          <div className="bg-voyager-accent/20 backdrop-blur-md border border-voyager-accent/30 rounded-full px-2 md:px-3 py-1 flex items-center gap-1.5 relative group/match">
             <div className="w-1.5 h-1.5 rounded-full bg-voyager-accent animate-pulse" />
             <span className="text-[8px] md:text-[10px] uppercase font-bold tracking-widest text-voyager-accent">{destination.intentScore}% Match</span>
             <button 
                onMouseEnter={() => setShowWhy(true)}
                onMouseLeave={() => setShowWhy(false)}
                className="ml-1 p-0.5 rounded-full hover:bg-voyager-accent/20 transition-colors pointer-events-auto"
             >
                <Info className="w-3 h-3 text-voyager-accent/60 hover:text-voyager-accent" />
             </button>

             <AnimatePresence>
                {showWhy && (
                  <motion.div
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="absolute left-full ml-3 top-0 w-64 p-4 bg-voyager-black/90 border border-voyager-accent/30 backdrop-blur-xl rounded-2xl shadow-2xl z-50 pointer-events-none"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="w-3 h-3 text-voyager-accent" />
                      <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-voyager-accent">Preference Match</span>
                    </div>
                    <p className="text-[10px] text-voyager-text leading-relaxed italic">
                      {destination.recommendationReason || `This Voyage algorithm identifies "${destination.tags?.[0] || 'unique attributes'}" as a primary match for your current Intent Graph, optimized for ${destination.country}.`}
                    </p>
                  </motion.div>
                )}
             </AnimatePresence>
          </div>
          <div className="bg-voyager-surface-bright/40 backdrop-blur-md border border-voyager-border rounded-full px-2 md:px-3 py-1 flex items-center gap-1.5">
             <MapPin className="w-2.5 h-2.5 md:w-3 md:h-3 text-voyager-muted" />
             <span className="text-[8px] md:text-[10px] uppercase font-bold tracking-widest text-voyager-muted">{destination.country}</span>
          </div>
          {destination.tags?.some(t => t === 'pet-friendly') && (
            <div className="bg-voyager-accent/20 backdrop-blur-md border border-voyager-accent/30 rounded-full px-2 md:px-3 py-1 flex items-center gap-1.5 shadow-lg shadow-voyager-accent/5">
               <Dog className="w-2.5 h-2.5 md:w-3 md:h-3 text-voyager-accent" />
               <span className="text-[8px] md:text-[10px] uppercase font-bold tracking-widest text-voyager-accent hidden sm:inline">Pet Ready</span>
            </div>
          )}
          {destination.tags?.some(t => t === 'accessibility') && (
            <div className="bg-voyager-accent/20 backdrop-blur-md border border-voyager-accent/30 rounded-full px-2 md:px-3 py-1 flex items-center gap-1.5 shadow-lg shadow-voyager-accent/5">
               <Accessibility className="w-2.5 h-2.5 md:w-3 md:h-3 text-voyager-accent" />
               <span className="text-[8px] md:text-[10px] uppercase font-bold tracking-widest text-voyager-accent hidden sm:inline">Accessible</span>
            </div>
          )}
          {destination.tags?.some(t => t === 'family-with-toddlers') && (
            <div className="bg-voyager-accent/20 backdrop-blur-md border border-voyager-accent/30 rounded-full px-2 md:px-3 py-1 flex items-center gap-1.5 shadow-lg shadow-voyager-accent/5">
               <Baby className="w-2.5 h-2.5 md:w-3 md:h-3 text-voyager-accent" />
               <span className="text-[8px] md:text-[10px] uppercase font-bold tracking-widest text-voyager-accent hidden sm:inline">Toddler Ready</span>
            </div>
          )}
        </motion.div>

        <motion.h3 
          style={{ transform: "translateZ(100px)" }}
          className="text-2xl md:text-6xl font-display font-medium text-white mb-1 md:mb-2 leading-[0.85] tracking-tight group-hover:text-voyager-accent transition-colors drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]"
        >
          {destination.name}
        </motion.h3>
        <motion.p 
          style={{ transform: "translateZ(60px)" }}
          className="text-voyager-muted text-[8px] md:text-xs line-clamp-2 mb-2 md:mb-4 leading-relaxed opacity-60 group-hover:opacity-100 transition-opacity"
        >
          {destination.description}
        </motion.p>

        {/* Highlights & Best Time - Clearly displayed and scannable */}
        <motion.div 
          style={{ transform: "translateZ(70px)" }}
          className="space-y-3 md:space-y-4 mb-4 md:mb-6 pt-1 md:pt-2"
        >
          <div className="flex flex-wrap gap-1 md:gap-1.5 leading-none">
            {destination.highlights?.slice(0, 3).map((h: string, i: number) => (
              <span key={i} className="text-[8px] md:text-[10px] uppercase font-black px-2 md:px-2.5 py-1 md:py-1.5 rounded-lg bg-voyager-black/60 border border-white/5 text-voyager-accent tracking-wider shadow-lg">
                {h}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-3 md:gap-4 bg-voyager-black/30 backdrop-blur-md border border-white/5 rounded-xl md:rounded-2xl p-2.5 md:p-3 w-fit">
            <div className="flex items-center gap-2 border-r border-white/10 pr-2 md:pr-3 mr-0.5 md:mr-1">
              <Calendar className="w-3 h-3 md:w-3.5 md:h-3.5 text-voyager-accent" />
              <div className="flex flex-col">
                <span className="text-[6px] md:text-[7px] uppercase font-black text-voyager-muted/50 tracking-widest leading-none mb-0.5 md:mb-1">Best Season</span>
                <span className="text-[9px] md:text-[11px] font-bold text-voyager-text leading-none">{destination.bestTimeToVisit?.join(', ') || 'All Year'}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Navigation className="w-3 h-3 md:w-3.5 md:h-3.5 text-voyager-accent/60" />
              <div className="flex flex-col">
                <span className="text-[6px] md:text-[7px] uppercase font-black text-voyager-muted/50 tracking-widest leading-none mb-0.5 md:mb-1">Logistics</span>
                <span className="text-[9px] md:text-[11px] font-bold text-voyager-accent/80 leading-none capitalize">{destination.travelType || 'International'}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Budget Grid */}
        {destination.budgetBreakdown && (
          <motion.div 
            style={{ transform: "translateZ(40px)" }}
            className="space-y-2 md:space-y-4 mb-3 md:mb-6 pt-2.5 md:pt-4 border-t border-white/10"
          >
             <div className="flex items-center justify-between">
                <span className="text-[7px] md:text-[9px] uppercase font-bold tracking-[0.2em] text-voyager-muted">Neural Pricing (₹)</span>
                <span className="text-sm md:text-2xl font-display font-bold text-voyager-text tracking-tighter">{formatCurrency(destination.estimatedBudget)}</span>
             </div>
             <div className="flex w-full gap-0.5 h-1 md:h-1.5 rounded-full overflow-hidden bg-white/5">
                <div 
                  title={`Stay: ${formatCurrency(destination.budgetBreakdown.hotels)}`}
                  style={{ flex: destination.budgetBreakdown.hotels }} 
                  className="bg-blue-400/80 rounded-sm" 
                />
                <div 
                  title={`Transit: ${formatCurrency(destination.budgetBreakdown.transit)}`}
                  style={{ flex: destination.budgetBreakdown.transit }} 
                  className="bg-purple-400/80 rounded-sm" 
                />
                <div 
                  title={`Explore: ${formatCurrency(destination.budgetBreakdown.exploration)}`}
                  style={{ flex: destination.budgetBreakdown.exploration }} 
                  className="bg-green-400/80 rounded-sm" 
                />
                <div 
                  title={`Bio: ${formatCurrency(destination.budgetBreakdown.activities)}`}
                  style={{ flex: destination.budgetBreakdown.activities }} 
                  className="bg-voyager-accent/80 rounded-sm" 
                />
             </div>
             <div className="flex justify-between text-[8px] uppercase tracking-widest font-black text-voyager-muted/50">
                <span className="flex items-center gap-1 text-blue-400/60"><Hotel className="w-2.5 h-2.5" /> Stay</span>
                <span className="flex items-center gap-1 text-purple-400/60"><Plane className="w-2.5 h-2.5" /> Move</span>
                <span className="flex items-center gap-1 text-green-400/60"><Navigation className="w-2.5 h-2.5" /> Explore</span>
                <span className="flex items-center gap-1 text-voyager-accent/60"><Coffee className="w-2.5 h-2.5" /> Bio</span>
             </div>
          </motion.div>
        )}

        {!isBackCard && (
          <button 
            onClick={onSelect}
            className="w-full bg-voyager-accent text-voyager-black rounded-2xl py-3.5 md:py-4 font-black uppercase tracking-[0.2em] text-[10px] md:text-[11px] hover:shadow-[0_0_40px_rgba(0,242,255,0.4)] transition-all flex items-center justify-center gap-2 group/btn pointer-events-auto ring-1 ring-white/20"
          >
            Detailed Trip Manifest <ChevronRight className="w-3.5 h-3.5 md:w-4 md:h-4 group-hover/btn:translate-x-1 transition-transform" />
          </button>
        )}
      </div>
    </motion.div>
  );
}

function SwipeableCard({ destination, onSwipe, onSelect }: any) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-25, 25]);
  const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0, 1, 1, 1, 0]);
  const likeOpacity = useTransform(x, [50, 150], [0, 1]);
  const skipOpacity = useTransform(x, [-50, -150], [0, 1]);

  const handleDragEnd = (_: any, info: any) => {
    if (info.offset.x > 100) onSwipe('like');
    else if (info.offset.x < -100) onSwipe('skip');
  };

  return (
    <motion.div
      style={{ x, rotate, opacity }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      whileDrag={{ scale: 1.05 }}
      className="absolute inset-0 z-10 cursor-grab active:cursor-grabbing"
    >
      <TiltedCard destination={destination} onSelect={onSelect} />
      
      {/* Swipe Indicators */}
      <motion.div style={{ opacity: likeOpacity }} className="absolute top-12 left-8 -rotate-12 border-4 border-voyager-accent text-voyager-accent px-4 py-1 rounded-xl font-black text-4xl uppercase tracking-widest z-20 pointer-events-none">
        LIKE
      </motion.div>
      <motion.div style={{ opacity: skipOpacity }} className="absolute top-12 right-8 rotate-12 border-4 border-red-400 text-red-400 px-4 py-1 rounded-xl font-black text-4xl uppercase tracking-widest z-20 pointer-events-none">
        SKIP
      </motion.div>
    </motion.div>
  );
}

function ActionButton({ icon: Icon, color, bgColor, borderColor, onClick }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center border transition-all hover:scale-110 active:scale-90 shadow-xl",
        bgColor, borderColor, color
      )}
    >
      <Icon className="w-6 h-6 md:w-7 md:h-7" />
    </button>
  );
}
