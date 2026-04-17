
export type TravelIntent = 'relaxation' | 'adventure' | 'party' | 'exploration' | 'spiritual' | 'luxury' | 'budget' | 'culture';
export type FoodPreference = 'veg' | 'non-veg' | 'vegan' | 'local' | 'fine-dining';
export type TravelStyle = 'solo' | 'couple' | 'friends' | 'family';
export type TravelPace = 'relaxed' | 'moderate' | 'fast-paced';
export type SpecialNeed = 'pet-friendly' | 'accessibility' | 'family-with-toddlers' | 'senior-friendly' | 'halal-friendly';

export type Persona = 'Explorer' | 'Luxury Traveler' | 'Backpacker' | 'Culture Seeker' | 'Zen Seeker';

export interface UserInteraction {
  destinationId: string;
  action: 'like' | 'skip' | 'dwell';
  timestamp: number;
  dwellTime?: number; // ms
}

export interface UserProfile {
  name?: string;
  intent: TravelIntent[];
  budget: {
    min: number;
    max: number;
    currency: string;
  };
  duration: number; // days
  travelStyle: TravelStyle;
  foodPreferences: FoodPreference[];
  interests: string[];
  pastDestinations?: string[];
  onboarded: boolean;
  mood?: string;
  persona?: Persona;
  interactions: UserInteraction[];
  specificNeeds?: SpecialNeed[];
  intentGraph: {
    preferredRegions: string[];
    dominantThemes: string[];
    sensitivityToPrice: number; // 0 to 1
  };
  preferredTravelType?: 'national' | 'international' | 'both';
  travelPace?: TravelPace;
  savedItineraries?: FullItinerary[];
}

export interface Destination {
  id: string;
  name: string;
  country: string;
  description: string;
  estimatedBudget: number;
  budgetBreakdown?: {
    hotels: number;
    transit: number; // flights/trains
    exploration: number;
    activities: number;
  };
  travelType: 'national' | 'international';
  bestTimeToVisit: string[];
  highlights: string[];
  imageUrl: string;
  score: number; // For personalization ranking
  intentScore?: number; // Elegant Dark UI needs these
  expertScore?: number; // Elegant Dark UI needs these
  tags: string[];
  recommendationReason?: string;
}

export interface Activity {
  name: string;
  description: string;
  cost: number;
  duration: string;
  type: 'attraction' | 'hidden-gem' | 'cafe' | 'nightlife' | 'activity' | 'photo-spot';
  location?: string;
  recommendationReason?: string;
}

export interface DayItinerary {
  day: number;
  activities: Activity[];
  foodRecommendations: Activity[];
}

export interface FullItinerary {
  destination: Destination;
  summary: string;
  days: DayItinerary[];
  flights: {
    suggestedPlatforms: string[];
    bestTimeToBook: string;
    avgPrice: number;
  };
  hotels: {
    name: string;
    style: string;
    avgPrice: number;
    description: string;
  }[];
  feasibility: {
    status: 'feasible' | 'tight' | 'not-recommended';
    reason: string;
  };
}
