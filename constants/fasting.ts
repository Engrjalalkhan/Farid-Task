export type FastingProtocol = {
  id: string;
  name: string;
  fastHours: number;
  eatHours: number;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  benefits: string[];
};

export const fastingProtocols: FastingProtocol[] = [
  {
    id: "16-8",
    name: "16:8",
    fastHours: 16,
    eatHours: 8,
    description: "Fast for 16 hours, eat during an 8-hour window",
    difficulty: 'beginner',
    benefits: ['Weight loss', 'Improved insulin sensitivity', 'Cellular repair']
  },
  {
    id: "18-6",
    name: "18:6",
    fastHours: 18,
    eatHours: 6,
    description: "Fast for 18 hours, eat during a 6-hour window",
    difficulty: 'intermediate',
    benefits: ['Enhanced fat burning', 'Better mental clarity', 'Autophagy']
  },
  {
    id: "20-4",
    name: "20:4",
    fastHours: 20,
    eatHours: 4,
    description: "Fast for 20 hours, eat during a 4-hour window",
    difficulty: 'advanced',
    benefits: ['Maximum autophagy', 'Rapid weight loss', 'Improved longevity']
  },
  {
    id: "14-10",
    name: "14:10",
    fastHours: 14,
    eatHours: 10,
    description: "Fast for 14 hours, eat during a 10-hour window",
    difficulty: 'beginner',
    benefits: ['Gentle introduction', 'Easy to maintain', 'Better digestion']
  },
  {
    id: "omad",
    name: "OMAD",
    fastHours: 23,
    eatHours: 1,
    description: "One Meal A Day - 23 hour fast with 1 hour eating window",
    difficulty: 'advanced',
    benefits: ['Extreme fat burning', 'Time efficiency', 'Mental discipline']
  },
  {
    id: "custom",
    name: "Custom",
    fastHours: 16,
    eatHours: 8,
    description: "Create your own custom fasting schedule",
    difficulty: 'intermediate',
    benefits: ['Personalized approach', 'Flexible timing', 'Adaptable']
  }
];

export const fastingPlans = [
  {
    id: 'beginner-weight-loss',
    name: 'Beginner Weight Loss',
    description: 'A gentle introduction to intermittent fasting focused on sustainable weight loss',
    protocolId: '16-8',
    duration: 30,
    goals: ['weight_loss', 'habit_building'],
    difficulty: 'beginner' as const,
    recommendations: [
      'Start with 12:12 for the first week',
      'Gradually increase fasting window',
      'Focus on whole foods during eating window',
      'Stay hydrated throughout the day',
    ],
  },
  {
    id: 'metabolic-boost',
    name: 'Metabolic Boost',
    description: 'Intermediate plan to enhance metabolism and improve insulin sensitivity',
    protocolId: '18-6',
    duration: 21,
    goals: ['metabolic_health', 'energy_boost'],
    difficulty: 'intermediate' as const,
    recommendations: [
      'Include strength training 3x per week',
      'Focus on protein-rich meals',
      'Monitor energy levels closely',
      'Consider electrolyte supplementation',
    ],
  },
  {
    id: 'advanced-transformation',
    name: 'Advanced Transformation',
    description: 'Intensive plan for experienced fasters seeking maximum results',
    protocolId: '20-4',
    duration: 14,
    goals: ['rapid_results', 'autophagy', 'mental_clarity'],
    difficulty: 'advanced' as const,
    recommendations: [
      'Ensure adequate sleep (7-9 hours)',
      'Monitor stress levels',
      'Include meditation or mindfulness',
      'Consider periodic refeeding days',
    ],
  },
  {
    id: 'maintenance',
    name: 'Maintenance Mode',
    description: 'Flexible plan for maintaining results and lifestyle balance',
    protocolId: '16-8',
    duration: 90,
    goals: ['maintenance', 'lifestyle_balance'],
    difficulty: 'beginner' as const,
    recommendations: [
      'Allow flexibility on weekends',
      'Focus on nutrient density',
      'Regular body composition checks',
      'Adjust based on life circumstances',
    ],
  },
];

export const fastingGoals = [
  { id: 'weight_loss', name: 'Weight Loss', icon: '⚖️' },
  { id: 'muscle_gain', name: 'Muscle Gain', icon: '💪' },
  { id: 'metabolic_health', name: 'Metabolic Health', icon: '🔥' },
  { id: 'mental_clarity', name: 'Mental Clarity', icon: '🧠' },
  { id: 'energy_boost', name: 'Energy Boost', icon: '⚡' },
  { id: 'longevity', name: 'Longevity', icon: '🌱' },
  { id: 'habit_building', name: 'Habit Building', icon: '🎯' },
  { id: 'autophagy', name: 'Autophagy', icon: '🔄' },
  { id: 'insulin_sensitivity', name: 'Insulin Sensitivity', icon: '📊' },
  { id: 'inflammation_reduction', name: 'Reduce Inflammation', icon: '🌿' },
];

export const recommendedFastingTimes = [
  {
    id: 'early-bird',
    name: 'Early Bird (6:00 PM - 10:00 AM)',
    time: '18:00',
    description: 'Perfect for early risers who want to break fast with breakfast',
    category: 'common' as const,
    protocolId: '16-8',
  },
  {
    id: 'standard',
    name: 'Standard (8:00 PM - 12:00 PM)',
    time: '20:00',
    description: 'Most popular timing - skip breakfast, eat lunch and dinner',
    category: 'common' as const,
    protocolId: '16-8',
  },
  {
    id: 'late-night',
    name: 'Night Owl (10:00 PM - 2:00 PM)',
    time: '22:00',
    description: 'Great for those who prefer late dinners and late breakfasts',
    category: 'common' as const,
    protocolId: '16-8',
  },
  {
    id: 'sunrise-fast',
    name: 'Sunrise Fast',
    time: '06:00',
    description: 'Start fasting at sunrise, following natural circadian rhythms',
    category: 'sunrise' as const,
    protocolId: '16-8',
  },
  {
    id: 'sunset-fast',
    name: 'Sunset Fast',
    time: '19:00',
    description: 'Begin fasting at sunset, aligning with natural light cycles',
    category: 'sunrise' as const,
    protocolId: '16-8',
  },
  {
    id: 'ramadan-style',
    name: 'Dawn to Dusk',
    time: '05:30',
    description: 'Traditional religious fasting from dawn to sunset',
    category: 'religious' as const,
    protocolId: 'custom',
  },
  {
    id: 'yom-kippur',
    name: '25-Hour Fast',
    time: '19:00',
    description: 'Extended fasting period for spiritual purposes',
    category: 'religious' as const,
    protocolId: 'custom',
  },
  {
    id: 'warrior-diet',
    name: 'Warrior Diet (6:00 PM)',
    time: '18:00',
    description: '20:4 protocol with one main meal in the evening',
    category: 'common' as const,
    protocolId: '20-4',
  },
  {
    id: 'omad-lunch',
    name: 'OMAD Lunch (12:00 PM)',
    time: '13:00',
    description: 'One meal a day at lunchtime',
    category: 'common' as const,
    protocolId: 'omad',
  },
  {
    id: 'omad-dinner',
    name: 'OMAD Dinner (6:00 PM)',
    time: '18:00',
    description: 'One meal a day in the evening',
    category: 'common' as const,
    protocolId: 'omad',
  },
];