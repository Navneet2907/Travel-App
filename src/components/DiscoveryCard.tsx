import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'motion/react';
import { 
  MapPin, 
  TrendingUp, 
  Hotel, 
  Plane, 
  Navigation, 
  Coffee, 
  Sparkles, 
  Map as MapIcon, 
  Maximize2, 
  Calendar, 
  ChevronRight,
  Accessibility,
  Dog,
  Baby,
  ShieldCheck
} from 'lucide-react';
import { Destination } from '../types';
import { formatCurrency } from '../lib/utils';
import { cn } from '../lib/utils';
import React from 'react';

interface DiscoveryCardProps {
  destination: Destination;
  index: number;
  onClick: () => void;
  [key: string]: any;
}

export default function DiscoveryCard({ destination, index, onClick }: DiscoveryCardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const [isHovered, setIsHovered] = React.useState(false);
  const [showMap, setShowMap] = React.useState(false);
  const [showWhy, setShowWhy] = React.useState(false);

  const rotateX = useSpring(useTransform(y, [-100, 100], [15, -15]), { stiffness: 300, damping: 30 });
  const rotateY = useSpring(useTransform(x, [-100, 100], [-15, 15]), { stiffness: 300, damping: 30 });
  
  // Parallax transforms for internal elements
  const imageX = useSpring(useTransform(x, [-100, 100], [-15, 15]), { stiffness: 300, damping: 40 });
  const imageY = useSpring(useTransform(y, [-100, 100], [-15, 15]), { stiffness: 300, damping: 40 });
  
  // Drift for neural elements (deeper parallax)
  const driftX = useSpring(useTransform(x, [-100, 100], [-30, 30]), { stiffness: 200, damping: 50 });
  const driftY = useSpring(useTransform(y, [-100, 100], [-30, 30]), { stiffness: 200, damping: 50 });
  
  const zoomScale = useSpring(isHovered ? 1.25 : 1.1, { stiffness: 200, damping: 25 });

  // Glare effect
  const glareX = useSpring(mouseX, { stiffness: 300, damping: 30 });
  const glareY = useSpring(mouseY, { stiffness: 300, damping: 30 });
  const glareOpacity = useSpring(useTransform(x, [-100, 0, 100], [0.4, 0, 0.4]), { stiffness: 300, damping: 30 });

  function handleMouseMove(event: React.MouseEvent<HTMLDivElement>) {
    setIsHovered(true);
    const rect = event.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mX = event.clientX - rect.left;
    const mY = event.clientY - rect.top;
    
    // Set relative % for tilt
    const xPct = (mX / width - 0.5) * 200;
    const yPct = (mY / height - 0.5) * 200;
    
    x.set(xPct);
    y.set(yPct);
    
    // Set absolute px for glare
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
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      className="group relative aspect-[4/5] rounded-[2rem] overflow-hidden cursor-pointer shadow-2xl bg-voyager-surface-bright border border-voyager-border perspective-1000 transition-all duration-500 hover:shadow-voyager-accent/20"
    >
      {/* Dynamic Glare */}
      <motion.div 
        style={{
          left: glareX,
          top: glareY,
          opacity: glareOpacity,
          background: "radial-gradient(circle, rgba(255,255,255,0.4) 0%, transparent 60%)",
          translateX: "-50%",
          translateY: "-50%",
        }}
        className="absolute w-64 h-64 pointer-events-none z-30 blur-2xl"
      />

      {/* Map Preview Interface */}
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
          {/* Map Icon / Static Map Image */}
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

      <motion.div 
        style={{ 
          x: imageX, 
          y: imageY,
          scale: zoomScale
        }}
        className="absolute inset-0 transition-opacity duration-700"
      >
        <img 
          src={destination.imageUrl} 
          alt={destination.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
      </motion.div>

      {/* Atmospheric Neural Grid (Reactive 3D) */}
      <motion.div
        style={{
          x: driftX,
          y: driftY,
          opacity: isHovered ? 0.3 : 0.1,
          transform: "translateZ(30px)",
        }}
        className="absolute inset-0 pointer-events-none z-20 transition-opacity duration-500"
      >
        <div className="w-full h-full opacity-20" style={{ backgroundImage: 'radial-gradient(circle, #00f2ff 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
        <div className="absolute inset-0 bg-gradient-to-br from-voyager-accent/5 to-transparent" />
      </motion.div>

          {/* Floating Tactical Labels (Z-drift) - Resized for importance */}
          {isHovered && (
            <motion.div
              style={{
                x: useTransform(x, [-100, 100], [40, -40]),
                y: useTransform(y, [-100, 100], [40, -40]),
                transform: "translateZ(120px)",
              }}
              className="absolute top-[20%] left-1/2 -translate-x-1/2 pointer-events-none z-50 text-[5px] font-mono text-voyager-accent/30 uppercase tracking-[0.4em] flex flex-col items-center gap-1 opacity-50"
            >
              <span>V-DATA STREAM ACTIVE</span>
            </motion.div>
          )}

      {/* Content */}
      <div 
        style={{ transform: "translateZ(60px)" }}
        className="absolute inset-0 p-4 md:p-8 flex flex-col justify-end pointer-events-none"
      >
        <div className="space-y-2 md:space-y-4">
          <motion.div 
            style={{ transform: "translateZ(80px)" }}
            className="flex flex-wrap gap-1.5 md:gap-2"
          >
            <span className="text-[7px] md:text-[10px] uppercase font-bold tracking-widest border border-voyager-accent/30 bg-voyager-accent/10 text-voyager-accent px-2 md:px-3 py-0.5 md:py-1 rounded-full backdrop-blur-md">
              {destination.travelType || 'International'}
            </span>
            {destination.tags?.some(t => t === 'pet-friendly') && (
              <span className="flex items-center gap-1 text-[7px] md:text-[10px] uppercase font-bold tracking-widest border border-voyager-accent/30 bg-voyager-accent/10 text-voyager-accent px-2 md:px-3 py-0.5 md:py-1 rounded-full backdrop-blur-md">
                <Dog className="w-2.5 h-2.5 md:w-3 md:h-3" /> <span className="hidden sm:inline">Pet Ready</span>
              </span>
            )}
            {destination.tags?.some(t => t === 'accessibility') && (
              <span className="flex items-center gap-1 text-[7px] md:text-[10px] uppercase font-bold tracking-widest border border-voyager-accent/30 bg-voyager-accent/10 text-voyager-accent px-2 md:px-3 py-0.5 md:py-1 rounded-full backdrop-blur-md">
                <Accessibility className="w-2.5 h-2.5 md:w-3 md:h-3" /> <span className="hidden sm:inline">Accessible</span>
              </span>
            )}
            {destination.tags?.some(t => t === 'family-with-toddlers') && (
              <span className="flex items-center gap-1 text-[7px] md:text-[10px] uppercase font-bold tracking-widest border border-voyager-accent/30 bg-voyager-accent/10 text-voyager-accent px-2 md:px-3 py-0.5 md:py-1 rounded-full backdrop-blur-md">
                <Baby className="w-2.5 h-2.5 md:w-3 md:h-3" /> <span className="hidden sm:inline">Toddler Friendly</span>
              </span>
            )}
          </motion.div>
 
          <motion.div style={{ transform: "translateZ(100px)" }}>
            <div className="flex items-center gap-1.5 text-voyager-accent mb-0.5 md:mb-1">
              <MapPin className="w-2.5 h-2.5 md:w-3 md:h-3" />
              <span className="text-[7px] md:text-[10px] uppercase font-bold tracking-widest">{destination.country}</span>
            </div>
            <h3 className="text-xl md:text-5xl font-display font-medium leading-[0.85] tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
              {destination.name}
            </h3>
          </motion.div>

          {/* Highlights & Best Time - Clearly displayed and scannable */}
          <motion.div 
            style={{ transform: "translateZ(70px)" }}
            className="space-y-3 pt-1 md:pt-2"
          >
            <div className="flex flex-wrap gap-1.5">
              {destination.highlights?.slice(0, 3).map((h, i) => (
                <span key={i} className="text-[8px] md:text-[10px] uppercase font-black px-2 md:px-2.5 py-1 md:py-1.5 rounded-lg bg-voyager-black/60 border border-white/5 text-voyager-accent tracking-wider shadow-lg">
                  {h}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-3 md:gap-4 bg-voyager-black/30 backdrop-blur-md border border-white/5 rounded-xl md:rounded-2xl p-2.5 md:p-3 w-fit">
              <div className="flex items-center gap-2 border-r border-white/10 pr-2.5 md:pr-3 mr-0.5 md:mr-1">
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

          {/* Budget Breakdown - Always Visible & Optimized */}
          {destination.budgetBreakdown && (
            <motion.div 
              style={{ transform: "translateZ(40px)" }}
              className="space-y-1.5 pt-2.5 md:pt-4 border-t border-white/10"
            >
               <div className="flex items-center justify-between text-[6px] md:text-[8px] uppercase tracking-[0.2em] font-black text-voyager-accent/60">
                  <span>Price Distribution</span>
                  <div className="flex gap-1.5">
                    <span className="flex items-center gap-0.5 text-blue-400"><Hotel className="w-1.5 h-1.5 md:w-2 md:h-2" /></span>
                    <span className="flex items-center gap-0.5 text-purple-400"><Plane className="w-1.5 h-1.5 md:w-2 md:h-2" /></span>
                    <span className="flex items-center gap-0.5 text-voyager-accent"><Coffee className="w-1.5 h-1.5 md:w-2 md:h-2" /></span>
                  </div>
               </div>
               <div className="flex w-full gap-0.5 h-1 md:h-1.5 rounded-full overflow-hidden bg-white/5">
                  <div 
                    title={`Stay: ${formatCurrency(destination.budgetBreakdown.hotels)}`}
                    style={{ flex: destination.budgetBreakdown.hotels }} 
                    className="bg-blue-400/80" 
                  />
                  <div 
                    title={`Transit: ${formatCurrency(destination.budgetBreakdown.transit)}`}
                    style={{ flex: destination.budgetBreakdown.transit }} 
                    className="bg-purple-400/80" 
                  />
                  <div 
                    title={`Hub: ${formatCurrency(destination.budgetBreakdown.exploration)}`}
                    style={{ flex: destination.budgetBreakdown.exploration }} 
                    className="bg-green-400/80" 
                  />
                  <div 
                    title={`Exp: ${formatCurrency(destination.budgetBreakdown.activities)}`}
                    style={{ flex: destination.budgetBreakdown.activities }} 
                    className="bg-voyager-accent/80" 
                  />
               </div>
            </motion.div>
          )}

          <motion.div 
            style={{ transform: "translateZ(50px)" }}
            className="flex items-center justify-between"
          >
            <div className="flex flex-col relative">
              <div className="flex items-center gap-1.5 mb-0.5">
                <span className="text-[10px] text-voyager-muted uppercase font-bold tracking-widest">Match Score</span>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowWhy(!showWhy);
                  }}
                  className="p-1 rounded-full bg-voyager-accent/10 border border-voyager-accent/20 hover:bg-voyager-accent group/why transition-all pointer-events-auto"
                >
                  <Sparkles className="w-2.5 h-2.5 text-voyager-accent group-hover/why:text-voyager-black transition-colors" />
                </button>

                <AnimatePresence>
                  {showWhy && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute bottom-full left-0 mb-3 w-64 p-4 bg-voyager-black/90 border border-voyager-accent/30 backdrop-blur-xl rounded-2xl shadow-2xl z-50 pointer-events-auto"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="w-3 h-3 text-voyager-accent" />
                        <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-voyager-accent">Personalization Logic</span>
                      </div>
                      <p className="text-[11px] text-voyager-text selection:bg-voyager-accent/30 leading-relaxed italic">
                        {destination.recommendationReason || `Aligned with your interest in "${destination.tags?.[0] || 'discovery'}" and matching your budget parameters for ${destination.country}. Interactions suggest a preference for ${destination.travelType} explorations.`}
                      </p>
                      <div className="absolute left-4 bottom-[-6px] w-3 h-3 bg-voyager-black border-r border-b border-voyager-accent/30 rotate-45" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <span className="text-lg font-display font-medium text-voyager-accent">{destination.intentScore || '96'}%</span>
            </div>
            <div className="flex flex-col items-end">
                <span className="text-[10px] text-voyager-muted uppercase font-bold tracking-widest">Base Budget</span>
                <span className="text-sm font-display text-voyager-text">{formatCurrency(destination.estimatedBudget)}</span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Hover Action - Responsive Sizing */}
      <div className="absolute inset-x-0 bottom-0 p-5 md:p-8 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 z-40">
          <div className="w-full py-3 md:py-4 bg-voyager-accent text-voyager-black font-black uppercase tracking-[0.2em] text-[9px] md:text-[11px] rounded-xl md:rounded-2xl flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(0,242,255,0.4)] pointer-events-auto ring-1 ring-white/20">
              View Plan <ChevronRight className="w-3 h-3 md:w-4 md:h-4" />
          </div>
      </div>
    </motion.div>
  );
}
