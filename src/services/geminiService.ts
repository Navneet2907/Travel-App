import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, Destination, FullItinerary } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

const MODEL_PRO = "gemini-3.1-pro-preview";
const MODEL_FLASH = "gemini-3.1-flash-lite-preview";

export class GeminiService {
  static async generateItinerary(destination: Destination, profile: UserProfile): Promise<FullItinerary> {
    const prompt = `Create a fully personalized 3-day itinerary for ${destination.name}, ${destination.country} in INDIAN RUPEES (INR).
    User Profile: ${JSON.stringify(profile)}
    Destination Info: ${JSON.stringify(destination)}
    Specialized Requirements: ${profile.specificNeeds?.join(', ') || 'Standard Voyage'}
    
    CRITICAL: 
    1. BREAK DOWN ALL COSTS IN INR (Indian Rupees).
    2. Suggest specific 5-star or high-end boutique hotels (luxury) or suitable options based on budget.
    3. Include Flight/Train comparisons from India if it's a National trip.
    4. Ensure the daily plan is highly specific with hidden gems.
    5. ADHERE TO THE TRAVEL PACE: "${profile.travelPace || 'moderate'}". (Relaxed = few activities, long lunch; Moderate = 3-4 key spots; Fast-paced = dense schedule).
    6. Respect specialized needs (pet-friendly, accessibility) if specified.
    7. Feasibility check: is this within ₹${profile.budget.max}?
    8. For each activity and food recommendation, include a brief 'recommendationReason' explaining why it fits this specific user.
    
    Return a single JSON object matching the FullItinerary interface.`;

    try {
      const response = await ai.models.generateContent({
        model: MODEL_PRO,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              days: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    day: { type: Type.NUMBER },
                    activities: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          name: { type: Type.STRING },
                          description: { type: Type.STRING },
                          cost: { type: Type.NUMBER },
                          duration: { type: Type.STRING },
                          type: { type: Type.STRING, enum: ["attraction", "hidden-gem", "cafe", "nightlife", "activity", "photo-spot"] },
                          recommendationReason: { type: Type.STRING }
                        }
                      }
                    },
                    foodRecommendations: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            name: { type: Type.STRING },
                            description: { type: Type.STRING },
                            cost: { type: Type.NUMBER },
                            type: { type: Type.STRING, enum: ["cafe", "activity"] },
                            recommendationReason: { type: Type.STRING }
                          }
                        }
                      }
                  }
                }
              },
              flights: {
                type: Type.OBJECT,
                properties: {
                  suggestedPlatforms: { type: Type.ARRAY, items: { type: Type.STRING } },
                  bestTimeToBook: { type: Type.STRING },
                  avgPrice: { type: Type.NUMBER }
                }
              },
              hotels: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    style: { type: Type.STRING },
                    avgPrice: { type: Type.NUMBER },
                    description: { type: Type.STRING }
                  }
                }
              },
              feasibility: {
                type: Type.OBJECT,
                properties: {
                  status: { type: Type.STRING, enum: ["feasible", "tight", "not-recommended"] },
                  reason: { type: Type.STRING }
                }
              }
            }
          }
        }
      });

      return {
        ...JSON.parse(response.text || "{}"),
        destination
      };
    } catch (error) {
      console.error("Gemini Itinerary Error:", error);
      throw error;
    }
  }

  static async searchTravel(query: string, profile: UserProfile): Promise<Destination[]> {
    const prompt = `Search for travel destinations matching this natural language query: "${query}".
    Take the user's existing profile into account: ${JSON.stringify(profile)}.
    Active Special Needs: ${profile.specificNeeds?.join(', ') || 'None'}
    
    CRITICAL:
    1. PROVIDE BOTH NATIONAL (INDIA) AND INTERNATIONAL OPTIONS.
    2. ALL CURRENCY VALUES MUST BE IN INDIAN RUPEES (INR).
    3. Include budgetBreakdown for each destination.
    4. Include 'recommendationReason' for each destination explaining why it fits the user profile and their specific needs.
    5. ADD CORRESPONDING TAGS (e.g. 'pet-friendly') if the destination supports it.
    
    Return an array of objects matching the Destination interface. 
    Use a descriptive seed word for images (e.g. "beach-bali").`;

    try {
      const response = await ai.models.generateContent({
        model: MODEL_FLASH,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                name: { type: Type.STRING },
                country: { type: Type.STRING },
                description: { type: Type.STRING },
                estimatedBudget: { type: Type.NUMBER },
                budgetBreakdown: {
                  type: Type.OBJECT,
                  properties: {
                    hotels: { type: Type.NUMBER },
                    transit: { type: Type.NUMBER },
                    exploration: { type: Type.NUMBER },
                    activities: { type: Type.NUMBER }
                  },
                  required: ["hotels", "transit", "exploration", "activities"]
                },
                travelType: { type: Type.STRING, enum: ["national", "international"] },
                bestTimeToVisit: { type: Type.ARRAY, items: { type: Type.STRING } },
                highlights: { type: Type.ARRAY, items: { type: Type.STRING } },
                imageUrl: { type: Type.STRING },
                tags: { type: Type.ARRAY, items: { type: Type.STRING } },
                recommendationReason: { type: Type.STRING },
              },
              required: ["id", "name", "country", "description", "estimatedBudget", "bestTimeToVisit", "highlights", "imageUrl", "tags", "recommendationReason"]
            }
          }
        }
      });

      const data = JSON.parse(response.text || "[]");
      return data.map((d: any) => ({
        ...d,
        imageUrl: `https://picsum.photos/seed/${d.imageUrl}-${d.id}/1920/1080`
      }));
    } catch (error) {
      console.error("Gemini Search Error:", error);
      return [];
    }
  }

  static async getDiscoveryDeck(profile: UserProfile): Promise<Destination[]> {
    const prompt = `Generate 10 travel destination cards for a swipe-based UI.
    User Profile: ${JSON.stringify(profile)}
    Specialized Requirements: ${profile.specificNeeds?.join(', ') || 'None'}
    
    CRITICAL: 
    1. PROVIDE BOTH NATIONAL (INDIA) AND INTERNATIONAL OPTIONS. Label them in travelType.
    2. ALL CURRENCY VALUES MUST BE IN INDIAN RUPEES (INR).
    3. 70% of cards must align deeply with their reported intent/mood/persona/specificNeeds.
    4. 30% of cards must be "exploratory".
    5. Include 'budgetBreakdown' (hotels, transit, exploration, activities) summing to estimatedBudget.
    6. Include 'recommendationReason' for each card.
    7. ADD CORRESPONDING TAGS (e.g. 'pet-friendly', 'accessibility', 'family-with-toddlers') if the destination supports it.
    
    Return an array of objects matching the Destination interface. 
    Use a descriptive seed word for images.`;

    try {
      const response = await ai.models.generateContent({
        model: MODEL_FLASH,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                name: { type: Type.STRING },
                country: { type: Type.STRING },
                description: { type: Type.STRING },
                estimatedBudget: { type: Type.NUMBER },
                budgetBreakdown: {
                  type: Type.OBJECT,
                  properties: {
                    hotels: { type: Type.NUMBER },
                    transit: { type: Type.NUMBER },
                    exploration: { type: Type.NUMBER },
                    activities: { type: Type.NUMBER }
                  },
                  required: ["hotels", "transit", "exploration", "activities"]
                },
                travelType: { type: Type.STRING, enum: ["national", "international"] },
                bestTimeToVisit: { type: Type.ARRAY, items: { type: Type.STRING } },
                highlights: { type: Type.ARRAY, items: { type: Type.STRING } },
                imageUrl: { type: Type.STRING },
                tags: { type: Type.ARRAY, items: { type: Type.STRING } },
                intentScore: { type: Type.NUMBER },
                expertScore: { type: Type.NUMBER },
                recommendationReason: { type: Type.STRING },
              },
              required: ["id", "name", "country", "description", "estimatedBudget", "budgetBreakdown", "travelType", "bestTimeToVisit", "highlights", "imageUrl", "tags", "intentScore", "expertScore", "recommendationReason"]
            }
          }
        }
      });

      const data = JSON.parse(response.text || "[]");
      return data.map((d: any) => ({
        ...d,
        imageUrl: `https://picsum.photos/seed/${d.imageUrl}-${d.id}/1920/1080`
      }));
    } catch (error) {
      console.error("Gemini Discovery Deck Error:", error);
      return [];
    }
  }

  static async updateIntentGraph(profile: UserProfile): Promise<Partial<UserProfile>> {
    const prompt = `Analyze this user's recent interactions (swipes, dwell times) and update their intent graph and persona.
    Current Profile: ${JSON.stringify(profile)}
    
    Interactions: ${JSON.stringify(profile.interactions)}
    
    Return a JSON object with:
    - persona: Explorer, Luxury Traveler, Backpacker, Culture Seeker, or Zen Seeker.
    - intentGraph: preferredRegions, dominantThemes (e.g., coastal, mountain, urban), sensitivityToPrice (0-1).`;

    try {
      const response = await ai.models.generateContent({
        model: MODEL_FLASH,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              persona: { type: Type.STRING },
              intentGraph: {
                type: Type.OBJECT,
                properties: {
                  preferredRegions: { type: Type.ARRAY, items: { type: Type.STRING } },
                  dominantThemes: { type: Type.ARRAY, items: { type: Type.STRING } },
                  sensitivityToPrice: { type: Type.NUMBER }
                }
              }
            }
          }
        }
      });

      return JSON.parse(response.text || "{}");
    } catch (error) {
      console.error("Gemini Intent Graph Error:", error);
      return {};
    }
  }

  static async regenerateSection(type: 'flights' | 'hotels' | 'day', itinerary: FullItinerary, dayNumber?: number): Promise<any> {
    const prompt = `Regenerate the ${type} section of this itinerary for ${itinerary.destination.name}.
    Current Itinerary: ${JSON.stringify(itinerary)}
    ${dayNumber ? `Targeting Day: ${dayNumber}` : ''}
    
    CRITICAL: Return ONLY a JSON object matching the section's schema (flights: {suggestedPlatforms[], bestTimeToBook, avgPrice}, hotels: {name, style, avgPrice, description}[], or day: {day, activities[], foodRecommendations[]}).
    Maintain consistency with the rest of the plan. Costs in INR.`;

    try {
      const response = await ai.models.generateContent({
        model: MODEL_FLASH,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: type === 'flights' ? {
            type: Type.OBJECT,
            properties: {
              suggestedPlatforms: { type: Type.ARRAY, items: { type: Type.STRING } },
              bestTimeToBook: { type: Type.STRING },
              avgPrice: { type: Type.NUMBER }
            }
          } : type === 'hotels' ? {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                style: { type: Type.STRING },
                avgPrice: { type: Type.NUMBER },
                description: { type: Type.STRING }
              }
            }
          } : {
            type: Type.OBJECT,
            properties: {
              day: { type: Type.NUMBER },
              activities: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    description: { type: Type.STRING },
                    cost: { type: Type.NUMBER },
                    duration: { type: Type.STRING },
                    type: { type: Type.STRING, enum: ["attraction", "hidden-gem", "cafe", "nightlife", "activity", "photo-spot"] }
                  }
                }
              },
              foodRecommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    description: { type: Type.STRING },
                    cost: { type: Type.NUMBER },
                    type: { type: Type.STRING, enum: ["cafe", "activity"] }
                  }
                }
              }
            }
          }
        }
      });

      return JSON.parse(response.text || "{}");
    } catch (error) {
      console.error(`Gemini Regenerate ${type} Error:`, error);
      throw error;
    }
  }
}
