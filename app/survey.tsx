import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Stack, router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronRight, Target, Clock, TrendingUp, Heart, LucideIcon } from 'lucide-react-native';
import { colors } from '@/constants/colors';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/auth-context';

interface SurveyData {
  goal: string;
  experience: string;
  motivation: string;
  healthConditions: string[];
}

interface GoalOption {
  id: string;
  label: string;
  icon: LucideIcon;
}

interface BasicOption {
  id: string;
  label: string;
}

const goals: GoalOption[] = [
  { id: 'weight_loss', label: 'Weight Loss', icon: TrendingUp },
  { id: 'health', label: 'Better Health', icon: Heart },
  { id: 'discipline', label: 'Build Discipline', icon: Target },
  { id: 'longevity', label: 'Longevity', icon: Clock },
];

const experiences: BasicOption[] = [
  { id: 'beginner', label: 'Complete Beginner' },
  { id: 'some_experience', label: 'Some Experience' },
  { id: 'experienced', label: 'Very Experienced' },
];

const motivations: BasicOption[] = [
  { id: 'lose_weight', label: 'Lose Weight' },
  { id: 'gain_muscle', label: 'Gain Muscle' },
  { id: 'improve_health', label: 'Improve Overall Health' },
  { id: 'mental_clarity', label: 'Mental Clarity' },
  { id: 'spiritual', label: 'Spiritual Reasons' },
];

const healthConditions: BasicOption[] = [
  { id: 'diabetes', label: 'Diabetes' },
  { id: 'heart_disease', label: 'Heart Disease' },
  { id: 'high_blood_pressure', label: 'High Blood Pressure' },
  { id: 'eating_disorder', label: 'Eating Disorder History' },
  { id: 'none', label: 'None of the above' },
];



export default function SurveyScreen() {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [surveyData, setSurveyData] = useState<SurveyData>({
    goal: '',
    experience: '',
    motivation: '',
    healthConditions: [],
  });
  const [loading, setLoading] = useState<boolean>(false);
  const { user } = useAuth();

  const steps = [
    {
      title: 'What\'s your main goal?',
      subtitle: 'This helps us personalize your experience',
      options: goals as (GoalOption | BasicOption)[],
      key: 'goal' as keyof SurveyData,
      multiSelect: false,
    },
    {
      title: 'What\'s your fasting experience?',
      subtitle: 'We\'ll adjust recommendations accordingly',
      options: experiences as (GoalOption | BasicOption)[],
      key: 'experience' as keyof SurveyData,
      multiSelect: false,
    },
    {
      title: 'What motivates you most?',
      subtitle: 'Understanding your why helps us support you better',
      options: motivations as (GoalOption | BasicOption)[],
      key: 'motivation' as keyof SurveyData,
      multiSelect: false,
    },
    {
      title: 'Any health conditions?',
      subtitle: 'This helps us provide safer recommendations',
      options: healthConditions as (GoalOption | BasicOption)[],
      key: 'healthConditions' as keyof SurveyData,
      multiSelect: true,
    },
  ];

  const currentStepData = steps[currentStep];

  const handleOptionSelect = (optionId: string) => {
    const { key, multiSelect } = currentStepData;
    
    if (multiSelect) {
      const currentValues = (surveyData[key] as string[]) || [];
      let newValues: string[];
      
      if (optionId === 'none') {
        newValues = currentValues.includes('none') ? [] : ['none'];
      } else {
        newValues = currentValues.includes(optionId)
          ? currentValues.filter(id => id !== optionId && id !== 'none')
          : [...currentValues.filter(id => id !== 'none'), optionId];
      }
      
      setSurveyData(prev => ({ ...prev, [key]: newValues }));
    } else {
      setSurveyData(prev => ({ ...prev, [key]: optionId }));
    }
  };

  const canProceed = () => {
    const { key, multiSelect } = currentStepData;
    const value = surveyData[key];
    
    if (multiSelect) {
      return ((value as string[]) || []).length > 0;
    }
    return value !== '';
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleComplete = async () => {
    // Check if Supabase is properly configured
    const isSupabaseConfigured = Boolean(
      process.env.EXPO_PUBLIC_SUPABASE_URL && 
      process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY &&
      process.env.EXPO_PUBLIC_SUPABASE_URL !== 'https://placeholder.supabase.co' &&
      process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY !== 'placeholder-key'
    );

    if (!user) {
      console.log('No user found when completing survey');
      console.log('Auth context state:', { user, loading });
      console.log('Supabase configured:', isSupabaseConfigured);
      
      // In demo mode, just proceed to subscription
      if (!isSupabaseConfigured) {
        console.log('Demo mode: Proceeding to subscription without user');
        router.replace('/subscription');
        return;
      }
      
      // If Supabase is configured but no user, there's an auth issue
      console.log('Auth issue detected, redirecting to login');
      router.replace('/login');
      return;
    }

    setLoading(true);
    
    try {
      console.log('Saving survey data for user:', user.id);
      console.log('Survey data:', surveyData);
      
      // First, check if the profile exists
      const { data: existingProfile, error: fetchError } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', user.id)
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') {
        // If the table doesn't exist, just proceed to subscription
        if (fetchError.code === '42P01') {
          console.log('Profiles table not found, proceeding to subscription without saving survey');
          router.replace('/subscription');
          return;
        }
        console.log('Error checking profile, but continuing:', {
          message: fetchError.message,
          code: fetchError.code
        });
        // If there's a database issue, just proceed to subscription
        console.log('Database issue detected, proceeding to subscription without saving survey');
        router.replace('/subscription');
        return;
      }

      let result;
      if (existingProfile) {
        // Profile exists, update it
        result = await supabase
          .from('profiles')
          .update({
            survey_completed: true,
            survey_data: surveyData,
            updated_at: new Date().toISOString(),
          })
          .eq('id', user.id)
          .select();
      } else {
        // Profile doesn't exist, create it
        result = await supabase
          .from('profiles')
          .insert({
            id: user.id,
            email: user.email || '',
            survey_completed: true,
            survey_data: surveyData,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .select();
      }

      const { data, error } = result;

      if (error) {
        console.log('Supabase error saving survey, but continuing:', {
          message: error.message,
          code: error.code
        });
        
        // If the columns don't exist, just proceed to subscription
        // This handles the case where the database schema isn't fully set up
        const errorMessage = error.message || '';
        if (error.code === '42703' || error.code === '42P01' || 
            (errorMessage && (errorMessage.includes('column') || errorMessage.includes('does not exist') || errorMessage.includes('relation')))) {
          console.log('Survey columns/table not found in database, proceeding without saving survey data');
          router.replace('/subscription');
          return;
        }
        
        // For other errors, still proceed but log them
        console.log('Survey save failed but proceeding to subscription:', {
          message: error.message,
          code: error.code
        });
        router.replace('/subscription');
        return;
      }

      console.log('Survey saved successfully:', data);
      router.replace('/subscription');
    } catch (error) {
      console.error('Unexpected error completing survey:', error);
      console.error('Error details:', {
        name: error instanceof Error ? error.name : 'Unknown',
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined
      });
      
      // Always proceed to subscription even if survey saving fails
      console.log('Proceeding to subscription despite survey error');
      router.replace('/subscription');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else {
      // If we're on the first step, navigate to login instead of going back
      router.replace('/login');
    }
  };

  const isSelected = (optionId: string) => {
    const { key, multiSelect } = currentStepData;
    const value = surveyData[key];
    
    if (multiSelect) {
      return ((value as string[]) || []).includes(optionId);
    }
    return value === optionId;
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <LinearGradient
        colors={[colors.primary, colors.primaryDark]}
        style={styles.gradient}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill, 
                    { width: `${((currentStep + 1) / steps.length) * 100}%` }
                  ]} 
                />
              </View>
              <Text style={styles.progressText}>
                {currentStep + 1} of {steps.length}
              </Text>
            </View>
            
            <Text style={styles.title}>{currentStepData.title}</Text>
            <Text style={styles.subtitle}>{currentStepData.subtitle}</Text>
          </View>

          <View style={styles.optionsContainer}>
            {currentStepData.options.map((option) => {
              const hasIcon = 'icon' in option && option.icon;
              const IconComponent = hasIcon ? (option as GoalOption).icon : undefined;
              
              return (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.optionButton,
                    isSelected(option.id) && styles.optionButtonSelected
                  ]}
                  onPress={() => handleOptionSelect(option.id)}
                  testID={`option-${option.id}`}
                >
                  <View style={styles.optionContent}>
                    {IconComponent && (
                      <IconComponent
                        size={24}
                        color={isSelected(option.id) ? colors.primary : colors.textSecondary}
                        style={styles.optionIcon}
                      />
                    )}
                    <Text style={[
                      styles.optionText,
                      isSelected(option.id) && styles.optionTextSelected
                    ]}>
                      {option.label}
                    </Text>
                  </View>
                  {isSelected(option.id) && (
                    <View style={styles.selectedIndicator} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.buttonContainer}>
            {currentStep > 0 && (
              <TouchableOpacity
                style={styles.backButton}
                onPress={handleBack}
                testID="back-button"
              >
                <Text style={styles.backButtonText}>Back</Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity
              style={[
                styles.nextButton,
                !canProceed() && styles.nextButtonDisabled,
                loading && styles.nextButtonDisabled
              ]}
              onPress={handleNext}
              disabled={!canProceed() || loading}
              testID="next-button"
            >
              <Text style={styles.nextButtonText}>
                {loading ? 'Saving...' : currentStep === steps.length - 1 ? 'Complete' : 'Next'}
              </Text>
              {!loading && <ChevronRight size={20} color={colors.white} />}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 60,
  },
  header: {
    marginBottom: 40,
  },
  progressContainer: {
    marginBottom: 32,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.white,
    borderRadius: 2,
  },
  progressText: {
    color: colors.white,
    fontSize: 14,
    opacity: 0.8,
    textAlign: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold' as const,
    color: colors.white,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.white,
    opacity: 0.8,
    textAlign: 'center',
    lineHeight: 22,
  },
  optionsContainer: {
    flex: 1,
    marginBottom: 32,
  },
  optionButton: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: colors.text,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  optionButtonSelected: {
    backgroundColor: colors.primaryLight,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionIcon: {
    marginRight: 16,
  },
  optionText: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '500' as const,
  },
  optionTextSelected: {
    color: colors.primary,
    fontWeight: '600' as const,
  },
  selectedIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.primary,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 20,
  },
  backButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  backButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '500' as const,
  },
  nextButton: {
    backgroundColor: colors.white,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 120,
  },
  nextButtonDisabled: {
    opacity: 0.5,
  },
  nextButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600' as const,
    marginRight: 8,
  },
});