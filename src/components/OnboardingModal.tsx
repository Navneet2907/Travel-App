import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, ChevronRight, Check, Map, Compass, DollarSign, Clock, Users, Coffee, Accessibility, Dog, Baby, ShieldCheck } from 'lucide-react';
import { UserProfile, TravelIntent, TravelStyle } from '../types';
import { cn } from '../lib/utils';
import confetti from 'canvas-confetti';

interface OnboardingStep {
  id: string;
  question: string;
  field: keyof UserProfile;
  options: { label: string; value: any; icon: any }[];
  multiple?: boolean;
}

const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'intent',
    question: "What's the primary intent of this voyage?",
    field: 'intent',
    multiple: true,
    options: [
      { label: 'Relaxation', value: 'relaxation', icon: Coffee },
      { label: 'Adventure', value: 'adventure', icon: Compass },
      { label: 'Culture & Arts', value: 'culture', icon: Map },
      { label: 'Nightlife', value: 'party', icon: Sparkles },
    ]
  },
  {
    id: 'budget',
    question: "Define your liquidity protocol (Budget)",
    field: 'budget',
    options: [
      { label: 'Value (₹0 - ₹50k)', value: { min: 0, max: 50000, currency: 'INR' }, icon: DollarSign },
      { label: 'Premium (₹50k - ₹2L)', value: { min: 50000, max: 200000, currency: 'INR' }, icon: DollarSign },
      { label: 'Signature (Luxury)', value: { min: 200000, max: 1000000, currency: 'INR' }, icon: Sparkles },
    ]
  },
  {
    id: 'duration',
    question: "Temporal displacement (Duration)",
    field: 'duration',
    options: [
      { label: 'Short Escape (2-4 days)', value: 3, icon: Clock },
      { label: 'Full Week (7-9 days)', value: 7, icon: Clock },
      { label: 'Deep Exploration', value: 14, icon: Map },
    ]
  },
  {
    id: 'style',
    question: "Travel Configuration",
    field: 'travelStyle',
    options: [
      { label: 'Solo Operative', value: 'solo', icon: Users },
      { label: 'Neural Bond (Couple)', value: 'couple', icon: Users },
      { label: 'The collective', value: 'friends', icon: Users },
    ]
  },
  {
    id: 'travelType',
    question: "Geographic Scope",
    field: 'preferredTravelType',
    options: [
      { label: 'National (India)', value: 'national', icon: Map },
      { label: 'International', value: 'international', icon: Sparkles },
      { label: 'Multiverse (Both)', value: 'both', icon: Compass },
    ]
  },
  {
    id: 'pace',
    question: "Select your kinetic preference (Travel Pace)",
    field: 'travelPace',
    options: [
      { label: 'Relaxed (Slow & Deep)', value: 'relaxed', icon: Coffee },
      { label: 'Moderate (Balanced)', value: 'moderate', icon: Compass },
      { label: 'Fast-paced (Cover more ground)', value: 'fast-paced', icon: Clock },
    ]
  },
  {
    id: 'needs',
    question: "Specialized Voyage Protocols?",
    field: 'specificNeeds',
    multiple: true,
    options: [
      { label: 'Pet-Friendly (Canine/Feline)', value: 'pet-friendly', icon: Dog },
      { label: 'Accessibility needs', value: 'accessibility', icon: Accessibility },
      { label: 'Family with Toddlers', value: 'family-with-toddlers', icon: Baby },
      { label: 'Senior-Friendly', value: 'senior-friendly', icon: ShieldCheck },
    ]
  },
];

export default function OnboardingModal({ onComplete, onLogout }: { onComplete: (profile: Partial<UserProfile>) => void, onLogout: () => void }) {
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [profile, setProfile] = useState<Partial<UserProfile>>({
    intent: [],
    interactions: [],
    intentGraph: {
      preferredRegions: [],
      dominantThemes: [],
      sensitivityToPrice: 0.5
    }
  });

  const currentStep = ONBOARDING_STEPS[currentStepIdx];
  const progress = ((currentStepIdx + 1) / ONBOARDING_STEPS.length) * 100;

  const handleSelect = (value: any) => {
    if (currentStep.multiple) {
      const currentValues = (profile[currentStep.field] as any[]) || [];
      const newValues = currentValues.includes(value)
        ? currentValues.filter(v => v !== value)
        : [...currentValues, value];
      setProfile({ ...profile, [currentStep.field]: newValues });
    } else {
      setProfile({ ...profile, [currentStep.field]: value });
      // Clear navigation to next step if not multiple
      setTimeout(() => nextStep(), 300);
    }
  };

  const nextStep = () => {
    if (currentStepIdx < ONBOARDING_STEPS.length - 1) {
      setCurrentStepIdx(prev => prev + 1);
    } else {
      handleComplete();
    }
  };

  const handleComplete = () => {
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#00f2ff', '#ffffff', '#121212']
    });
    onComplete({ ...profile, onboarded: true });
  };

  const isSelected = (value: any) => {
    const current = profile[currentStep.field];
    if (Array.isArray(current)) return current.includes(value);
    // Compare non-primitives carefully
    if (typeof value === 'object') return JSON.stringify(current) === JSON.stringify(value);
    return current === value;
  };

  const canContinue = currentStep.multiple 
    ? ((profile[currentStep.field] as any[]) || []).length > 0
    : profile[currentStep.field] !== undefined;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-voyager-black">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,242,255,0.05)_0%,transparent_50%)]" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-xl bg-voyager-surface-bright border border-voyager-border rounded-3xl overflow-hidden shadow-2xl relative max-h-[90vh] flex flex-col"
      >
        {/* Progress Rail */}
        <div className="h-1 w-full bg-voyager-border shrink-0">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="h-full bg-voyager-accent shadow-[0_0_10px_rgba(0,242,255,0.5)]"
          />
        </div>

        <div className="p-6 md:p-8 overflow-y-auto custom-scrollbar flex-1 lg:max-h-none">
          <div className="mb-8 md:mb-12 relative">
            {currentStepIdx === 0 && (
              <motion.button
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={onLogout}
                className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest text-voyager-muted hover:text-voyager-accent transition-all mb-6 group"
              >
                <ChevronRight className="w-4 h-4 rotate-180 group-hover:-translate-x-1 transition-transform" />
                Back to Entrance
              </motion.button>
            )}
            <div className="flex items-center gap-2 text-voyager-accent mb-4">
              <Sparkles className="w-4 h-4" />
              <span className="text-[10px] uppercase font-bold tracking-[0.3em]">Neural Link Established</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-display font-medium leading-tight">
              {currentStep.question}
            </h2>
            {currentStep.multiple && (
              <p className="text-voyager-muted text-xs mt-2 uppercase tracking-widest font-bold">Select all that apply</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-1 gap-3"
              >
                {currentStep.options.map((opt) => (
                  <button
                    key={opt.label}
                    onClick={() => handleSelect(opt.value)}
                    className={cn(
                      "flex items-center justify-between p-4 md:p-5 rounded-2xl border transition-all duration-300 text-left group",
                      isSelected(opt.value)
                        ? "bg-voyager-accent/10 border-voyager-accent text-voyager-text shadow-[0_0_20px_rgba(0,242,255,0.1)]"
                        : "bg-voyager-black border-voyager-border text-voyager-muted hover:border-voyager-accent/50 hover:bg-voyager-surface-bright"
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "p-3 rounded-xl border transition-all",
                        isSelected(opt.value) ? "bg-voyager-accent text-voyager-black border-voyager-accent" : "bg-voyager-surface-bright border-voyager-border group-hover:border-voyager-accent/30"
                      )}>
                        <opt.icon className="w-5 h-5" />
                      </div>
                      <span className="font-medium tracking-tight">{opt.label}</span>
                    </div>
                    {isSelected(opt.value) && (
                      <Check className="w-5 h-5 text-voyager-accent" />
                    )}
                  </button>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-12 flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <div className="text-[10px] uppercase font-bold tracking-widest text-voyager-muted">
                Step {currentStepIdx + 1} of {ONBOARDING_STEPS.length}
              </div>
            </div>
            {currentStep.multiple && (
              <button
                onClick={nextStep}
                disabled={!canContinue}
                className="flex items-center gap-2 bg-voyager-accent text-voyager-black px-6 md:px-8 py-2.5 md:py-3 rounded-full font-bold uppercase tracking-widest text-[10px] md:text-xs disabled:opacity-30 disabled:grayscale transition-all hover:shadow-[0_0_20px_rgba(0,242,255,0.4)]"
              >
                Continue <ChevronRight className="w-3.5 h-3.5 md:w-4 md:h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="p-6 bg-voyager-black border-t border-voyager-border flex items-center justify-between">
          <p className="text-[9px] uppercase tracking-widest text-voyager-muted font-bold">
            Personalization Engine v2.4 (MCQ Protocol)
          </p>
          <div className="flex gap-1">
            {[...Array(ONBOARDING_STEPS.length)].map((_, i) => (
              <div 
                key={i} 
                className={cn(
                  "w-1 h-1 rounded-full",
                  i <= currentStepIdx ? "bg-voyager-accent" : "bg-voyager-border"
                )} 
              />
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
