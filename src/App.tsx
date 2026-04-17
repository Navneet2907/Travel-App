import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, 
  Search, 
  Map as MapIcon, 
  User, 
  Heart, 
  Plane, 
  Hotel, 
  Coffee, 
  Camera, 
  Sparkles,
  ChevronRight,
  TrendingUp,
  X,
  Sun,
  Moon,
  LogIn
} from 'lucide-react';
import { UserProfile, Destination, FullItinerary } from './types';
import { GeminiService } from './services/geminiService';
import OnboardingModal from './components/OnboardingModal';
import DiscoveryFeed from './components/DiscoveryFeed';
import DiscoveryDeck from './components/DiscoveryDeck';
import ItineraryView from './components/ItineraryView';
import DiscoveryCard from './components/DiscoveryCard';
import SearchModal from './components/SearchModal';
import LoginModal from './components/LoginModal';
import FilterBar from './components/FilterBar';
import { cn } from './lib/utils';

const INITIAL_PROFILE: UserProfile = {
  intent: [],
  budget: { min: 500, max: 2000, currency: 'INR' },
  duration: 7,
  travelStyle: 'solo',
  foodPreferences: [],
  interests: [],
  onboarded: false,
  interactions: [],
  intentGraph: {
    preferredRegions: [],
    dominantThemes: [],
    sensitivityToPrice: 0.5
  },
  preferredTravelType: 'both',
  travelPace: 'moderate',
  specificNeeds: [],
  savedItineraries: []
};

export default function App() {
  const [user, setUser] = useState<{ name: string; email: string; photoURL?: string; isGuest?: boolean } | null>(() => {
    const saved = localStorage.getItem('voyager_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('voyager_profile');
    return saved ? JSON.parse(saved) : INITIAL_PROFILE;
  });

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedItinerary, setSelectedItinerary] = useState<FullItinerary | null>(null);
  const [activeTab, setActiveTab] = useState<'discover' | 'itinerary' | 'saved'>('discover');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'feed' | 'swipe'>('swipe');

  const [filters, setFilters] = useState({
    travelType: 'both' as 'national' | 'international' | 'both',
    maxBudget: 2000000,
    activities: [] as string[],
    specificNeeds: [] as string[]
  });

  const availableTags = useMemo(() => {
    const tags = new Set<string>();
    destinations.forEach(d => {
      d.tags?.forEach(t => tags.add(t));
      d.highlights?.forEach(h => tags.add(h));
    });
    return Array.from(tags).sort();
  }, [destinations]);

  const filteredDestinations = useMemo(() => {
    return destinations.filter(dest => {
      const matchesType = filters.travelType === 'both' || dest.travelType === filters.travelType;
      const matchesBudget = dest.estimatedBudget <= filters.maxBudget;
      const matchesActivities = filters.activities.length === 0 || 
        filters.activities.some(act => 
          dest.tags?.some(t => t.toLowerCase() === act.toLowerCase()) || 
          dest.highlights?.some(h => h.toLowerCase() === act.toLowerCase())
        );
      
      const matchesNeeds = filters.specificNeeds.length === 0 ||
        filters.specificNeeds.every(need => 
          dest.tags?.includes(need) || 
          dest.highlights?.some(h => h.toLowerCase().includes(need.toLowerCase()))
        );

      return matchesType && matchesBudget && matchesActivities && matchesNeeds;
    });
  }, [destinations, filters]);

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  useEffect(() => {
    localStorage.setItem('voyager_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('voyager_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('voyager_user');
    }
  }, [user]);

  useEffect(() => {
    if (profile.onboarded && destinations.length === 0) {
      loadRecommendations();
    }
  }, [profile.onboarded]);

  const loadRecommendations = async () => {
    setLoading(true);
    try {
      const recs = await GeminiService.getDiscoveryDeck(profile);
      setDestinations(recs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInteraction = async (destinationId: string, action: 'like' | 'skip' | 'dwell', dwellTime: number) => {
    if (!profile) return;

    const newInteraction: any = { destinationId, action, timestamp: Date.now(), dwellTime };
    const updatedInteractions = [...(profile.interactions || []), newInteraction];
    
    // Every 3 interactions, update intent graph
    if (updatedInteractions.length > 0 && updatedInteractions.length % 3 === 0) {
      const tempProfile = { ...profile, interactions: updatedInteractions };
      const updates = await GeminiService.updateIntentGraph(tempProfile);
      setProfile({ ...tempProfile, ...updates });
      // Optionally refresh feed if they are swiping and ran out
    } else {
      setProfile({ ...profile, interactions: updatedInteractions });
    }
  };

  const handleSearch = async (query: string) => {
    setLoading(true);
    try {
      const results = await GeminiService.searchTravel(query, profile);
      setDestinations(results);
      setActiveTab('discover');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDestination = async (dest: Destination) => {
    setLoading(true);
    try {
      const itinerary = await GeminiService.generateItinerary(dest, profile);
      setSelectedItinerary(itinerary);
      setActiveTab('itinerary');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveItinerary = (itinerary: FullItinerary) => {
    setProfile(prev => {
      const saved = prev.savedItineraries || [];
      // Prevent duplicates
      if (saved.some(s => s.destination.id === itinerary.destination.id)) return prev;
      return {
        ...prev,
        savedItineraries: [...saved, itinerary]
      };
    });
  };

  const handleRemoveSaved = (id: string) => {
    setProfile(prev => ({
      ...prev,
      savedItineraries: (prev.savedItineraries || []).filter(s => s.destination.id !== id)
    }));
  };

  const handleLogin = (authenticatedUser: any) => {
    setUser(authenticatedUser);
    setIsAuthModalOpen(false);
  };

  const handleLogout = () => {
    setUser(null);
    setProfile(INITIAL_PROFILE);
    localStorage.clear();
    window.location.reload();
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row relative">
      {/* UI Noise/Grain Overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-[100] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
      
      {/* Background Organic Shapes */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10 bg-voyager-black">
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            x: [0, 100, 0],
            y: [0, 50, 0]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-1/4 -left-1/4 w-[80vw] h-[80vw] bg-voyager-accent/5 rounded-full blur-[120px]" 
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.3, 1],
            x: [0, -150, 0],
            y: [0, 100, 0]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/2 -right-1/4 w-[60vw] h-[60vw] bg-purple-500/5 rounded-full blur-[150px]" 
        />
      </div>
      <AnimatePresence>
        {isSearchOpen && (
          <SearchModal 
            onSearch={handleSearch} 
            onClose={() => setIsSearchOpen(false)} 
          />
        )}
      </AnimatePresence>

      {/* Sidebar Navigation */}
      <nav className="lg:w-[280px] md:w-[80px] w-full lg:h-screen md:h-screen h-16 bg-voyager-black md:flex-col flex flex-row items-stretch border-r border-voyager-border z-50 fixed bottom-0 md:relative overflow-hidden transition-all duration-300">
        <div className="hidden md:flex flex-col p-4 lg:p-8 h-full">
          <div className="text-xl font-bold tracking-tighter mb-12 flex items-center justify-between">
            <span className="lg:block hidden">VOYAGER<span className="text-voyager-accent">.AI</span></span>
            <span className="lg:hidden block text-voyager-accent">V.</span>
          </div>

          <div className="space-y-8 flex-1">
            <section>
              <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-voyager-muted mb-4 lg:block hidden">Discovery Engine</p>
              <div className="flex flex-col gap-4">
                <NavIcon 
                  icon={Compass} 
                  active={activeTab === 'discover'} 
                  onClick={() => setActiveTab('discover')} 
                  label="Exploration Feed"
                />
                <NavIcon 
                  icon={MapIcon} 
                  active={activeTab === 'itinerary'} 
                  onClick={() => setActiveTab('itinerary')} 
                  label="Journey Planner"
                />
                <NavIcon 
                  icon={Heart} 
                  active={activeTab === 'saved'} 
                  onClick={() => setActiveTab('saved')} 
                  label="Archived States"
                />
              </div>
            </section>

            <section className="lg:block hidden">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] uppercase font-bold tracking-widest text-voyager-muted">Neural Persona</span>
                <span className="text-[10px] uppercase font-bold tracking-widest text-voyager-accent">{profile?.persona || 'Analyzing...'}</span>
              </div>
              <div className="h-1 bg-voyager-border rounded-full overflow-hidden">
                 <motion.div 
                   initial={{ width: 0 }}
                   animate={{ width: profile?.interactions?.length ? Math.min((profile.interactions.length / 10) * 100, 100) + '%' : '10%' }}
                   className="h-full bg-voyager-accent shadow-[0_0_10px_rgba(0,242,255,0.5)]" 
                 />
              </div>
            </section>

            <section className="lg:block hidden">
              <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-voyager-muted mb-4">Intent Graph Nodes</p>
              <div className="flex flex-wrap gap-2">
                 {profile?.intentGraph?.dominantThemes?.slice(0, 4).map(theme => (
                   <span key={theme} className="px-2 py-1 bg-voyager-accent/5 border border-voyager-accent/20 rounded-md text-[9px] uppercase font-bold text-voyager-accent">{theme}</span>
                 )) || <span className="text-[9px] text-voyager-muted italic">Awaiting data cluster...</span>}
              </div>
            </section>
          </div>

          <div className="mt-auto pt-8 border-t border-voyager-border space-y-6">
            {user && !user.isGuest ? (
              <div className="flex items-center justify-between group/user">
                <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-full bg-voyager-surface-bright border border-voyager-accent flex items-center justify-center overflow-hidden">
                      {user.photoURL ? (
                        <img src={user.photoURL} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-4 h-4 text-voyager-muted" />
                      )}
                   </div>
                   <div className="lg:flex flex-col hidden">
                     <span className="text-xs font-bold text-voyager-text truncate max-w-[120px]">{user.name}</span>
                     <span className="text-[9px] text-voyager-muted uppercase tracking-widest font-bold text-voyager-accent">Pro Account</span>
                   </div>
                </div>
                <button 
                  onClick={handleLogout}
                  className="p-1.5 rounded-lg text-voyager-muted hover:text-red-400 hover:bg-red-400/10 transition-all opacity-0 group-hover/user:opacity-100 lg:block hidden"
                  title="Sever Neural Link"
                >
                   <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : user && user.isGuest ? (
               <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-voyager-surface-bright border border-voyager-muted flex items-center justify-center overflow-hidden">
                        <User className="w-4 h-4 text-voyager-muted" />
                    </div>
                    <div className="lg:flex flex-col hidden">
                      <span className="text-xs font-bold text-voyager-text">Guest Traveler</span>
                      <span className="text-[9px] text-voyager-muted uppercase tracking-widest font-bold">Ephemeral State</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => setIsAuthModalOpen(true)}
                    className="w-full py-2.5 bg-voyager-accent/10 border border-voyager-accent/30 text-voyager-accent rounded-xl font-bold uppercase tracking-widest text-[9px] hover:bg-voyager-accent hover:text-voyager-black transition-all flex items-center justify-center gap-2 group"
                  >
                    <LogIn className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" /> Sync for Pro Results
                  </button>
               </div>
            ) : (
              <button 
                onClick={() => setIsAuthModalOpen(true)}
                className="w-full py-3 bg-voyager-accent text-voyager-black rounded-xl font-bold uppercase tracking-widest text-[10px] hover:shadow-[0_0_20px_rgba(0,242,255,0.4)] transition-all flex items-center justify-center gap-2"
              >
                <LogIn className="w-3.5 h-3.5" /> Authenticate
              </button>
            )}
          </div>
        </div>

        {/* Mobile Nav */}
        <div className="md:hidden flex w-full justify-around items-center px-4 bg-voyager-black border-t border-voyager-border">
          <NavIcon icon={Compass} active={activeTab === 'discover'} onClick={() => setActiveTab('discover')} />
          <NavIcon icon={MapIcon} active={activeTab === 'itinerary'} onClick={() => setActiveTab('itinerary')} />
          <NavIcon icon={Heart} active={activeTab === 'saved'} onClick={() => setActiveTab('saved')} />
          {user ? (
            <button 
              onClick={handleLogout}
              className="p-2 text-voyager-muted hover:text-red-400"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            <NavIcon icon={User} active={false} onClick={() => {}} />
          )}
        </div>
      </nav>

      <main className="flex-1 overflow-hidden relative pb-16 md:pb-0">
        <AnimatePresence mode="wait">
          {!user || isAuthModalOpen ? (
            <LoginModal 
              onLogin={handleLogin} 
              onCancel={user ? () => setIsAuthModalOpen(false) : undefined}
            />
          ) : !profile.onboarded ? (
            <OnboardingModal 
              onComplete={(updatedProfile) => setProfile(prev => ({ ...prev, ...updatedProfile, onboarded: true }))} 
              onLogout={handleLogout}
            />
          ) : activeTab === 'discover' ? (
            <motion.div 
              key="discover"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="h-full bg-voyager-surface overflow-y-auto"
            >
              <div className="max-w-7xl mx-auto p-4 md:p-12">
                <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 md:mb-12">
                  <div>
                    <p className="text-voyager-accent font-sans text-[8px] md:text-[10px] uppercase font-bold tracking-[0.3em] mb-2 md:mb-3">Discovery Mode Activated</p>
                    <h1 className="text-4xl md:text-8xl font-display font-medium leading-[0.9] tracking-tighter">
                      Intent Core
                    </h1>
                  </div>
                  <div className="flex flex-wrap gap-2 md:gap-4 mt-4 md:mt-0">
                    <div className="bg-voyager-surface-bright border border-voyager-border rounded-full p-1 flex">
                      <button 
                         onClick={() => setViewMode('swipe')}
                         className={cn("px-4 md:px-6 py-1.5 md:py-2 rounded-full text-[9px] md:text-[10px] font-bold uppercase tracking-widest transition-all", viewMode === 'swipe' ? "bg-voyager-accent text-voyager-black shadow-[0_0_15px_rgba(0,242,255,0.3)]" : "text-voyager-muted hover:text-white")}
                      >
                         Swipe
                      </button>
                      <button 
                         onClick={() => setViewMode('feed')}
                         className={cn("px-4 md:px-6 py-1.5 md:py-2 rounded-full text-[9px] md:text-[10px] font-bold uppercase tracking-widest transition-all", viewMode === 'feed' ? "bg-voyager-accent text-voyager-black shadow-[0_0_15px_rgba(0,242,255,0.3)]" : "text-voyager-muted hover:text-white")}
                      >
                         Feed
                      </button>
                    </div>
                    <button 
                      onClick={() => setIsSearchOpen(true)}
                      className="flex-1 md:flex-none px-6 md:px-8 py-3 md:py-4 bg-voyager-black border border-voyager-accent rounded-full flex items-center justify-center gap-2 md:gap-4 shadow-[0_0_30px_rgba(0,242,255,0.15)] hover:shadow-[0_0_40px_rgba(0,242,255,0.3)] transition-all group"
                    >
                      <Search className="w-4 h-4 md:w-5 md:h-5 group-hover:text-voyager-accent transition-colors" />
                      <span className="text-xs md:text-sm font-bold uppercase tracking-widest whitespace-nowrap">Neural Refinement</span>
                    </button>
                  </div>
                </header>

                <FilterBar 
                  filters={filters} 
                  setFilters={setFilters} 
                  availableTags={availableTags} 
                />

                {viewMode === 'swipe' ? (
                  <div className="py-12">
                     <DiscoveryDeck 
                       destinations={filteredDestinations} 
                       onSwipe={handleInteraction}
                       onSelect={handleSelectDestination}
                     />
                  </div>
                ) : (
                  <DiscoveryFeed 
                    destinations={filteredDestinations} 
                    loading={loading}
                    onSelect={handleSelectDestination}
                  />
                )}
              </div>
            </motion.div>
          ) : activeTab === 'itinerary' && selectedItinerary ? (
            <ItineraryView 
              itinerary={selectedItinerary} 
              onClose={() => setActiveTab('discover')}
              onSave={handleSaveItinerary}
            />
          ) : activeTab === 'saved' ? (
             <div className="h-full bg-voyager-surface overflow-y-auto">
                <div className="max-w-7xl mx-auto p-4 md:p-12">
                   <header className="mb-12">
                      <p className="text-voyager-accent font-sans text-[10px] uppercase font-bold tracking-[0.3em] mb-3">Neural Archive</p>
                      <h1 className="text-4xl md:text-8xl font-display font-medium leading-[0.9] tracking-tighter">
                        Saved States
                      </h1>
                   </header>

                   {profile.savedItineraries?.length ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                         {profile.savedItineraries.map((saved, idx) => (
                           <div key={saved.destination.id} className="relative group">
                              <DiscoveryCard 
                                destination={saved.destination} 
                                index={idx}
                                onClick={() => {
                                  setSelectedItinerary(saved);
                                  setActiveTab('itinerary');
                                }}
                              />
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRemoveSaved(saved.destination.id);
                                }}
                                className="absolute top-4 left-4 z-50 p-2 bg-red-500/20 border border-red-500/40 rounded-full text-red-400 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 hover:text-white"
                              >
                                 <X className="w-4 h-4" />
                              </button>
                           </div>
                         ))}
                      </div>
                   ) : (
                      <div className="flex flex-col items-center justify-center py-24 text-center">
                        <Heart className="w-16 h-16 text-voyager-accent mx-auto mb-6 opacity-20" />
                        <h2 className="text-2xl font-display mb-4">No Neural Patterns Found</h2>
                        <p className="text-voyager-muted max-w-sm mx-auto mb-8 text-sm leading-relaxed">
                          Your archive is currently a void. Save journeys from the exploration feed to anchor them in your persistent buffer.
                        </p>
                        <button 
                          onClick={() => setActiveTab('discover')}
                          className="px-8 py-3 bg-voyager-accent text-voyager-black rounded-full font-bold uppercase tracking-widest text-xs hover:shadow-[0_0_20px_rgba(0,242,255,0.4)] transition-all"
                        >
                          Explore Now
                        </button>
                      </div>
                   )}
                </div>
             </div>
          ) : (
             <div className="h-full flex items-center justify-center p-12">
                <div className="text-center">
                  <Heart className="w-12 h-12 text-voyager-accent mx-auto mb-4 opacity-50" />
                  <h2 className="text-2xl font-display">No saved voyages yet</h2>
                  <p className="text-voyager-muted mt-2">Start your exploration to save favorite spots.</p>
                  <button 
                    onClick={() => setActiveTab('discover')}
                    className="mt-6 px-8 py-3 bg-voyager-accent text-white rounded-full font-medium hover:bg-voyager-accent-light transition-all"
                  >
                    Explore Now
                  </button>
                </div>
             </div>
          )}
        </AnimatePresence>
      </main>


      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-voyager-black/80 backdrop-blur-md z-[100] flex flex-center flex-col items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          >
            <Compass className="w-16 h-16 text-voyager-accent" />
          </motion.div>
          <p className="mt-8 font-display text-xl tracking-widest uppercase animate-pulse">
            Voyager is dreaming...
          </p>
          <p className="text-voyager-muted text-sm mt-2">Crafting your unique itinerary</p>
        </div>
      )}
    </div>
  );
}

function NavIcon({ icon: Icon, active, onClick, label }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "group flex items-center gap-4 transition-all w-full text-left p-2 rounded-xl",
        active ? "text-voyager-accent" : "text-voyager-muted hover:text-voyager-text hover:bg-voyager-surface-bright"
      )}
    >
      <div className={cn(
        "p-2 rounded-lg transition-all border shrink-0",
        active ? "bg-voyager-accent/10 border-voyager-accent/30 text-voyager-accent shadow-[0_0_15px_rgba(0,242,255,0.1)]" : "bg-transparent border-transparent"
      )}>
        <Icon className="w-5 h-5 lg:w-4 lg:h-4" />
      </div>
      <span className="text-[11px] font-bold uppercase tracking-widest whitespace-nowrap hidden lg:block">{label}</span>
    </button>
  );
}

