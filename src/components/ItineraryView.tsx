import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  MapPin, 
  Plane, 
  Hotel, 
  Clock, 
  DollarSign, 
  Calendar, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle,
  Camera,
  Coffee,
  Music,
  ChevronRight,
  Sparkles,
  Info,
  Edit3,
  Save,
  RefreshCw,
  Trash2,
  Plus,
  ArrowLeft
} from 'lucide-react';
import { FullItinerary, Activity, DayItinerary } from '../types';
import { cn, formatCurrency } from '../lib/utils';
import { GeminiService } from '../services/geminiService';

export default function ItineraryView({ itinerary, onClose, onSave }: any) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [localItinerary, setLocalItinerary] = useState<FullItinerary>(itinerary);
  const [loadingSection, setLoadingSection] = useState<string | null>(null);

  const { destination, summary, days, flights, hotels, feasibility } = localItinerary;

  const handleUpdateField = (section: string, field: string, value: any, index?: number, subfield?: string) => {
    setLocalItinerary(prev => {
      const next = { ...prev };
      if (section === 'flights') {
        (next.flights as any)[field] = value;
      } else if (section === 'hotels' && index !== undefined) {
        (next.hotels[index] as any)[field] = value;
      } else if (section === 'summary') {
        next.summary = value;
      }
      return next;
    });
  };

  const handleUpdateActivity = (dayIndex: number, type: 'activities' | 'foodRecommendations', actIndex: number, field: string, value: any) => {
    setLocalItinerary(prev => {
      const next = { ...prev };
      const day = { ...next.days[dayIndex] };
      const arr = [...(day as any)[type]];
      arr[actIndex] = { ...arr[actIndex], [field]: value };
      (day as any)[type] = arr;
      next.days[dayIndex] = day;
      return next;
    });
  };

  const handleDeleteActivity = (dayIndex: number, type: 'activities' | 'foodRecommendations', actIndex: number) => {
    setLocalItinerary(prev => {
      const next = { ...prev };
      const day = { ...next.days[dayIndex] };
      const arr = (day as any)[type].filter((_: any, i: number) => i !== actIndex);
      (day as any)[type] = arr;
      next.days[dayIndex] = day;
      return next;
    });
  };

  const handleAddActivity = (dayIndex: number, type: 'activities' | 'foodRecommendations') => {
    const newAct: Activity = {
      name: 'New Activity',
      description: 'Describe this activity...',
      cost: 0,
      duration: '2h',
      type: type === 'activities' ? 'activity' : 'cafe'
    };
    setLocalItinerary(prev => {
      const next = { ...prev };
      const day = { ...next.days[dayIndex] };
      (day as any)[type] = [...(day as any)[type], newAct];
      next.days[dayIndex] = day;
      return next;
    });
  };

  const handleRegenerate = async (section: 'flights' | 'hotels' | 'day', dayNumber?: number) => {
    const id = section === 'day' ? `day-${dayNumber}` : section;
    setLoadingSection(id);
    try {
      const result = await GeminiService.regenerateSection(section, localItinerary, dayNumber);
      setLocalItinerary(prev => {
        const next = { ...prev };
        if (section === 'flights') next.flights = result;
        else if (section === 'hotels') next.hotels = result;
        else if (section === 'day') {
          const idx = next.days.findIndex(d => d.day === dayNumber);
          if (idx !== -1) next.days[idx] = result;
        }
        return next;
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSection(null);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] bg-voyager-black overflow-y-auto"
    >
      {/* Hero Section */}
      <div className="relative h-[40vh] md:h-[50vh] min-h-[300px] md:min-h-[400px]">
        <img 
          src={destination.imageUrl} 
          alt={destination.name}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover" 
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/60 to-black" />
        
        <div className="absolute top-4 left-4 right-4 md:top-8 md:left-8 md:right-8 flex justify-between items-start z-10">
          <button 
            onClick={onClose}
            className="w-10 h-10 md:w-12 md:h-12 bg-voyager-black/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/20 hover:bg-voyager-accent group transition-all"
          >
            <X className="w-5 h-5 md:w-6 md:h-6 group-hover:text-voyager-black transition-colors text-white" />
          </button>
          
          <div className="flex gap-2 h-fit">
             <button 
                onClick={() => setIsEditing(!isEditing)}
                className={cn(
                  "px-3 md:px-6 py-2 md:py-2.5 border rounded-full text-[8px] md:text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-1.5 md:gap-2",
                  isEditing ? "bg-red-500/20 border-red-500 text-red-500" : "bg-voyager-black/20 backdrop-blur-md border-white/20 text-white hover:bg-white/10"
                )}
             >
                {isEditing ? <X className="w-3 h-3" /> : <Edit3 className="w-3 h-3" />}
                <span className="hidden sm:inline">{isEditing ? 'Cancel' : 'Edit Plan'}</span>
             </button>
             
             {isEditing ? (
               <button 
                  onClick={() => setIsEditing(false)}
                  className="px-3 md:px-6 py-2 md:py-2.5 bg-voyager-accent text-voyager-black rounded-full text-[8px] md:text-[10px] font-bold uppercase tracking-widest hover:shadow-[0_0_20px_rgba(0,242,255,0.4)] transition-all flex items-center gap-1.5 md:gap-2"
               >
                  <Save className="w-3 h-3" /> <span className="hidden sm:inline">Commit</span>
               </button>
             ) : (
                <div className="flex gap-2">
                   <button 
                      onClick={() => {
                        onSave(localItinerary);
                        setIsSaved(true);
                        setTimeout(() => setIsSaved(false), 2000);
                      }}
                      className={cn(
                        "px-3 md:px-6 py-2 md:py-2.5 rounded-full text-[8px] md:text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-1.5 md:gap-2",
                        isSaved ? "bg-green-500 text-white shadow-[0_0_20px_rgba(34,197,94,0.4)]" : "bg-voyager-accent text-voyager-black hover:shadow-[0_0_20px_rgba(0,242,255,0.4)]"
                      )}
                   >
                      {isSaved ? <CheckCircle2 className="w-3 h-3" /> : <Save className="w-3 h-3" />}
                      <span className="hidden sm:inline">{isSaved ? 'Archived' : 'Save Journey'}</span>
                   </button>
                   <button className="px-3 md:px-6 py-2 md:py-2.5 bg-voyager-black/20 backdrop-blur-md border border-white/20 text-white rounded-full text-[8px] md:text-[10px] font-bold uppercase tracking-widest hover:bg-white/10 transition-all">
                      Export
                   </button>
                </div>
             )}
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-5 md:p-16 max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center gap-2 text-voyager-accent mb-2 md:mb-4">
              <Sparkles className="w-4 h-4 md:w-5 md:h-5" />
              <span className="text-[9px] md:text-sm font-bold uppercase tracking-[0.4em]">Integrated Trip Manifest</span>
            </div>
            <h1 className="text-3xl md:text-8xl lg:text-9xl font-display font-medium leading-[0.85] mb-4 md:mb-6 text-white tracking-tighter drop-shadow-2xl">
              {destination.name}
              <span className="block text-voyager-accent text-[10px] md:text-2xl mt-2 md:mt-4 font-sans font-black tracking-[0.3em] opacity-80 uppercase italic">{destination.country} / ALPHA SECTOR</span>
            </h1>
            <div className="flex flex-wrap gap-3 md:gap-6 items-center text-white/70">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 md:w-4 md:h-4 text-voyager-accent" />
                <span className="font-medium text-[10px] md:text-base">{destination.country}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 md:w-4 md:h-4 text-voyager-accent" />
                <span className="font-medium text-[10px] md:text-base">3 Days Optimized</span>
              </div>
              <FeasibilityBadge status={feasibility.status} />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-4 md:p-16 space-y-12 md:space-y-24">
        
        {/* Overview */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-12">
          <div className="lg:col-span-2">
            <h2 className="text-sm uppercase tracking-[0.3em] text-voyager-muted mb-4 md:mb-6 font-bold">Executive Summary</h2>
            {isEditing ? (
              <textarea 
                value={summary}
                onChange={(e) => handleUpdateField('summary', '', e.target.value)}
                className="w-full bg-voyager-surface-bright/50 border border-voyager-border rounded-xl p-4 text-voyager-text text-lg focus:border-voyager-accent outline-none min-h-[150px]"
              />
            ) : (
              <p className="text-xl md:text-3xl font-display leading-tight text-voyager-text">
                {summary}
              </p>
            )}
          </div>
          <div className="glass p-6 md:p-8 rounded-3xl border-voyager-accent/20">
            <h3 className="text-xs uppercase tracking-[0.3em] text-voyager-accent mb-4 md:mb-6 font-bold">Feasibility Logic</h3>
            <p className="text-sm text-voyager-muted leading-relaxed italic">
              "{feasibility.reason}"
            </p>
          </div>
        </section>

        {/* Logistics Manifest */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          <div className="glass p-6 md:p-8 rounded-3xl relative group border-voyager-border/50">
            <div className="flex items-center justify-between mb-6 md:mb-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <Plane className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                   <h3 className="text-xl font-display font-medium">Logistics Hub</h3>
                   <span className="text-[10px] text-blue-400 font-bold uppercase tracking-widest">Active Bookings</span>
                </div>
              </div>
              {isEditing && (
                <button 
                  onClick={() => handleRegenerate('flights')}
                  disabled={loadingSection === 'flights'}
                  className="p-2 bg-white/5 rounded-lg hover:bg-voyager-accent group/btn transition-all disabled:opacity-50"
                  title="Regenerate Flights"
                >
                  <RefreshCw className={cn("w-4 h-4 text-voyager-muted group-hover/btn:text-voyager-black", loadingSection === 'flights' && "animate-spin")} />
                </button>
              )}
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b border-voyager-border pb-4">
                <span className="text-voyager-muted text-sm">Best time to book</span>
                {isEditing ? (
                  <input 
                    type="text" 
                    value={flights.bestTimeToBook}
                    onChange={(e) => handleUpdateField('flights', 'bestTimeToBook', e.target.value)}
                    className="bg-transparent text-right outline-none text-voyager-accent font-bold"
                  />
                ) : (
                  <span className="font-medium text-voyager-text text-sm">{flights.bestTimeToBook}</span>
                )}
              </div>
              <div className="flex justify-between items-center border-b border-voyager-border pb-4">
                <span className="text-voyager-muted text-sm">Avg. Cost</span>
                {isEditing ? (
                  <input 
                    type="number" 
                    value={flights.avgPrice}
                    onChange={(e) => handleUpdateField('flights', 'avgPrice', Number(e.target.value))}
                    className="bg-transparent text-right outline-none text-voyager-accent font-bold text-xl"
                  />
                ) : (
                  <span className="text-xl md:text-2xl font-display font-bold font-mono text-voyager-text">{formatCurrency(flights.avgPrice)}</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {flights.suggestedPlatforms.map(p => (
                  <span key={p} className="text-[10px] uppercase font-bold tracking-widest bg-voyager-surface-bright border border-voyager-border px-2 py-1 rounded text-voyager-muted">{p}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="glass p-6 md:p-8 rounded-3xl relative border-voyager-border/50">
            <div className="flex items-center justify-between mb-6 md:mb-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                  <Hotel className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-xl font-display font-medium">Stay Nodes</h3>
                  <span className="text-[10px] text-purple-400 font-bold uppercase tracking-widest">Reservation Matrix</span>
                </div>
              </div>
              {isEditing && (
                <button 
                  onClick={() => handleRegenerate('hotels')}
                  disabled={loadingSection === 'hotels'}
                  className="p-2 bg-white/5 rounded-lg hover:bg-voyager-accent group/btn transition-all disabled:opacity-50"
                  title="Regenerate Hotels"
                >
                  <RefreshCw className={cn("w-4 h-4 text-voyager-muted group-hover/btn:text-voyager-black", loadingSection === 'hotels' && "animate-spin")} />
                </button>
              )}
            </div>
            <div className="space-y-6">
              {hotels.map((h, i) => (
                <div key={i} className="flex gap-4 group">
                  <div className="w-16 h-16 rounded-2xl bg-voyager-surface-bright shrink-0 flex items-center justify-center border border-voyager-border relative">
                     <Hotel className="w-6 h-6 text-voyager-muted" />
                  </div>
                  <div className="flex-1">
                    {isEditing ? (
                      <div className="space-y-2">
                        <input 
                          type="text" 
                          value={h.name}
                          onChange={(e) => handleUpdateField('hotels', 'name', e.target.value, i)}
                          className="bg-transparent w-full font-bold text-voyager-text border-b border-voyager-border outline-none focus:border-voyager-accent"
                        />
                        <div className="flex justify-between items-center">
                          <input 
                            type="text" 
                            value={h.style}
                            onChange={(e) => handleUpdateField('hotels', 'style', e.target.value, i)}
                            className="bg-transparent text-xs text-voyager-muted outline-none"
                          />
                          <input 
                            type="number" 
                            value={h.avgPrice}
                            onChange={(e) => handleUpdateField('hotels', 'avgPrice', Number(e.target.value), i)}
                            className="bg-transparent text-xs text-right text-voyager-accent font-bold outline-none font-mono"
                          />
                        </div>
                      </div>
                    ) : (
                      <>
                        <h4 className="font-bold text-voyager-text text-sm md:text-base">{h.name}</h4>
                        <p className="text-xs text-voyager-muted mb-1">{h.style}</p>
                        <p className="text-xs text-voyager-accent font-bold font-mono">{formatCurrency(h.avgPrice)}/night</p>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* The Itinerary Grid */}
        <section>
          <h2 className="text-sm uppercase tracking-[0.3em] text-voyager-muted mb-12 font-bold text-center">Curated Daily Routes</h2>
          <div className="space-y-24">
            {days.map((day, dIdx) => (
              <div key={dIdx} className="relative">
                <div className="flex flex-col md:flex-row gap-12">
                  <div className="md:w-32 shrink-0">
                    <div className="sticky top-12">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-sm text-voyager-accent font-bold uppercase tracking-widest block">Cycle {day.day}</span>
                        {isEditing && (
                          <button 
                            onClick={() => handleRegenerate('day', day.day)}
                            disabled={loadingSection === `day-${day.day}`}
                            className="p-1 rounded bg-white/5 hover:bg-voyager-accent group/btn disabled:opacity-50"
                          >
                             <RefreshCw className={cn("w-3 h-3 text-voyager-muted group-hover/btn:text-voyager-black", loadingSection === `day-${day.day}` && "animate-spin")} />
                          </button>
                        )}
                      </div>
                      <h3 className="text-6xl font-display font-black leading-none opacity-20">0{day.day}</h3>
                    </div>
                  </div>
                  
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-12">
                     <div className="space-y-8">
                        <div className="flex items-center justify-between">
                          <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-voyager-muted">
                             <Calendar className="w-3 h-3" /> Morning & Afternoon
                          </h4>
                          {isEditing && (
                            <button onClick={() => handleAddActivity(dIdx, 'activities')} className="p-1 rounded bg-voyager-accent/10 border border-voyager-accent/20 text-voyager-accent hover:bg-voyager-accent hover:text-voyager-black transition-all">
                               <Plus className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                        {day.activities.filter(a => a.type !== 'nightlife').map((act, aIdx) => (
                          <ActivityCard 
                            key={aIdx} 
                            activity={act} 
                            isEditing={isEditing}
                            onUpdate={(field: string, val: any) => handleUpdateActivity(dIdx, 'activities', aIdx, field, val)}
                            onDelete={() => handleDeleteActivity(dIdx, 'activities', aIdx)}
                          />
                        ))}
                     </div>
                     <div className="space-y-8">
                        <div className="flex items-center justify-between">
                          <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-voyager-muted">
                             <Music className="w-3 h-3" /> Evening & Dining
                          </h4>
                          {isEditing && (
                            <button onClick={() => handleAddActivity(dIdx, 'foodRecommendations')} className="p-1 rounded bg-voyager-accent/10 border border-voyager-accent/20 text-voyager-accent hover:bg-voyager-accent hover:text-voyager-black transition-all">
                               <Plus className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                        <div className="space-y-8">
                          {day.foodRecommendations.map((food, fIdx) => (
                            <ActivityCard 
                              key={`f-${fIdx}`} 
                              activity={food} 
                              isEditing={isEditing}
                              onUpdate={(field: string, val: any) => handleUpdateActivity(dIdx, 'foodRecommendations', fIdx, field, val)}
                              onDelete={() => handleDeleteActivity(dIdx, 'foodRecommendations', fIdx)}
                            />
                          ))}
                          {day.activities.filter(a => a.type === 'nightlife').map((night, nIdx) => (
                            <ActivityCard 
                              key={`n-${nIdx}`} 
                              activity={night} 
                              isEditing={isEditing}
                              onUpdate={(field: string, val: any) => handleUpdateActivity(dIdx, 'activities', nIdx, field, val)} // Simplified for edit
                              onDelete={() => handleDeleteActivity(dIdx, 'activities', nIdx)}
                            />
                          ))}
                        </div>
                     </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Footer Delight */}
        <footer className="pt-24 pb-12 text-center border-t border-voyager-border">
           <p className="text-voyager-muted text-sm max-w-lg mx-auto leading-relaxed px-4">
             This voyage is living documentation. As you interact with these recommendations, 
             Voyager updates your Intent Graph to better predict your next state.
           </p>
           <button 
             onClick={onClose}
             className="mt-12 px-12 py-4 glass rounded-full font-bold uppercase tracking-[0.2em] hover:bg-voyager-accent hover:text-voyager-black transition-all"
           >
             Continue Exploration
           </button>
        </footer>
      </div>
    </motion.div>
  );
}

function FeasibilityBadge({ status }: { status: FullItinerary['feasibility']['status'] }) {
  const configs = {
    feasible: { icon: CheckCircle2, text: 'Highly Feasible', color: 'text-green-400 bg-green-400/10' },
    tight: { icon: AlertTriangle, text: 'Budget Constraints', color: 'text-yellow-400 bg-yellow-400/10' },
    'not-recommended': { icon: XCircle, text: 'Logistics Conflict', color: 'text-red-400 bg-red-400/10' },
  };
  const config = configs[status];
  const Icon = config.icon;

  return (
    <div className={cn("flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest", config.color)}>
       <Icon className="w-3 h-3" />
       {config.text}
    </div>
  );
}

function ActivityCard({ activity, isEditing, onUpdate, onDelete }: any) {
  const [showWhy, setShowWhy] = useState(false);
  const icons = {
    attraction: Camera,
    'hidden-gem': Sparkles,
    cafe: Coffee,
    nightlife: Music,
    activity: Clock,
    'photo-spot': Camera,
  };
  const Icon = (icons as any)[activity.type] || Clock;

  return (
    <div className="itinerary-step relative border-l-2 border-voyager-accent pl-5 md:pl-8 pb-8 md:pb-10 group">
      <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-voyager-black border-2 border-voyager-accent group-hover:bg-voyager-accent transition-colors" />
      <div className="relative">
        {isEditing && (
          <button 
            onClick={onDelete}
            className="absolute -right-2 md:-right-4 -top-2 p-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all z-10"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        )}
        <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] uppercase font-bold tracking-widest text-voyager-accent">Step Analysis</span>
            <div className="relative">
              <button 
                onMouseEnter={() => setShowWhy(true)}
                onMouseLeave={() => setShowWhy(false)}
                onClick={() => setShowWhy(!showWhy)}
                className="p-1 rounded-full hover:bg-voyager-accent/10 transition-colors pointer-events-auto"
              >
                <Info className="w-3 h-3 text-voyager-accent/60 hover:text-voyager-accent transition-colors" />
              </button>

              <AnimatePresence>
                {showWhy && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute bottom-full left-0 mb-2 w-56 md:w-64 p-3 md:p-4 bg-voyager-black/95 border border-voyager-accent/30 backdrop-blur-xl rounded-2xl shadow-2xl z-50 pointer-events-none"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="w-3 h-3 text-voyager-accent" />
                      <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-voyager-accent">Decision Rationale</span>
                    </div>
                    <p className="text-[10px] text-voyager-text leading-relaxed italic">
                      {activity.recommendationReason || `Optimized for your "${activity.type}" preferences and identified as a high-density interaction point based on your persona.`}
                    </p>
                    <div className="absolute left-3 bottom-[-6px] w-3 h-3 bg-voyager-black border-r border-b border-voyager-accent/30 rotate-45" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="h-[1px] w-4 md:w-8 bg-voyager-accent/30" />
            <Icon className="w-3 h-3 text-voyager-muted" />
        </div>
        
        {isEditing ? (
          <div className="space-y-2 mb-4">
             <input 
              type="text" 
              value={activity.name}
              onChange={(e) => onUpdate('name', e.target.value)}
              className="w-full bg-white/5 border border-voyager-border rounded-lg p-2 text-voyager-text text-base md:text-lg outline-none focus:border-voyager-accent"
             />
             <textarea 
              value={activity.description}
              onChange={(e) => onUpdate('description', e.target.value)}
              className="w-full bg-white/5 border border-voyager-border rounded-lg p-2 text-xs md:text-sm text-voyager-muted outline-none focus:border-voyager-accent min-h-[80px]"
             />
          </div>
        ) : (
          <>
            <h5 className="text-lg md:text-xl font-medium mb-1 md:mb-2 group-hover:text-voyager-accent transition-colors">{activity.name}</h5>
            <p className="text-xs md:text-sm text-voyager-muted leading-relaxed mb-4 max-w-md">
              {activity.description}
            </p>
          </>
        )}
        
        <div className="flex gap-4 items-center">
            {isEditing ? (
              <div className="flex items-center gap-2 bg-voyager-surface-bright border border-voyager-border rounded-lg px-2">
                 <Clock className="w-3 h-3 text-voyager-muted" />
                 <input 
                  type="text" 
                  value={activity.duration}
                  onChange={(e) => onUpdate('duration', e.target.value)}
                  className="bg-transparent text-[10px] uppercase font-bold tracking-widest text-voyager-muted outline-none py-1 w-12"
                 />
              </div>
            ) : (
              activity.duration && (
                <div className="px-3 py-1 bg-voyager-surface-bright border border-voyager-border rounded-lg text-[10px] uppercase font-bold tracking-widest text-voyager-muted flex items-center gap-2">
                  <Clock className="w-3 h-3" /> {activity.duration}
                </div>
              )
            )}
            <div className="text-[10px] uppercase font-bold tracking-widest text-voyager-accent flex items-center gap-2">
               ✅ Highly Feasible
            </div>
        </div>
      </div>
    </div>
  );
}
