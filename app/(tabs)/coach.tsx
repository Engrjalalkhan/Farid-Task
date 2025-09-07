import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Bot, MessageCircle, Target, Zap, Sparkles, TrendingUp, Calendar } from 'lucide-react-native';
import { router } from 'expo-router';


import { useFasting } from '@/hooks/fasting-store';
import { usePremium } from '@/hooks/use-premium';
import { fastingPlans, fastingGoals } from '@/constants/fasting';
import { Card } from '@/components/Card';
import { PremiumGate } from '@/components/PremiumGate';
import { useTheme } from '@/hooks/theme-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Purchases from 'react-native-purchases';


export default function CoachScreen() {
  const {
    settings,
    currentPlan,
    coachMessages,
    weightHistory,
    measurementHistory,
    fastingHistory,
    setFastingPlan,
    generateCoachRecommendation,
    addCoachMessage,
  } = useFasting();
  const { colors: currentColors } = useTheme();
  const { requirePremium, gateVisible, gateFeature, gateFeatureKey, gateDescription, closeGate } = usePremium();

  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  const handleGenerateRecommendation = async () => {
    if (!requirePremium('AI Coach Analysis', 'ADVANCED_ANALYTICS', 'Get personalized AI-powered recommendations based on your fasting data')) {
      return;
    }
    
    setIsGenerating(true);
    try {
      const userProfile = {
        personalInfo: settings,
        currentPlan: currentPlan || undefined,
        weightHistory,
        measurementHistory,
        coachMessages,
      };
      
      await generateCoachRecommendation(userProfile);
    } catch {
      Alert.alert('Error', 'Failed to generate recommendation. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const FIRST_QUICKADVICE_KEY = 'first_quickadvice_done';
  const handleStartReminding = async (topic: string) => {
    try {
      // Check if this is the first fasting session
      const firstFastingDone = await AsyncStorage.getItem(FIRST_QUICKADVICE_KEY);
  
      if (!firstFastingDone) {
        // ✅ First fasting session is free
        console.log('✅ First fasting is free');

        //show the form
        handleQuickAdvice(topic);
        await AsyncStorage.setItem(FIRST_QUICKADVICE_KEY, 'true');
        return;
      }
  
      // Check RevenueCat subscription
      const customerInfo = await Purchases.getCustomerInfo();
  
      if (typeof customerInfo.entitlements.active['Pro'] !== 'undefined') {
        // ✅ Premium user → allow fasting
        console.log('👑 Premium user → start fasting');
        //show the form
        handleQuickAdvice(topic);
      } else {
        // 🚧 Non-premium → show subscription page
        console.log('💰 Non-premium → redirect to subscription');
        router.push('/subscription');
      }
    } catch (e) {
      console.error('⚠️ Error checking subscription:', e);
      //Alert.alert('Error', 'Could not verify subscription status. Please try again.');
    }
  };
  const handleQuickAdvice = (topic: string) => {
    // Redirect to messages tab with the topic as a pre-filled question
    router.push({
      pathname: '/(tabs)/messages',
      params: { question: `Give me quick advice about ${topic} in intermittent fasting.` }
    });
  };

  const handleChatRedirect = () => {
    // Redirect to messages tab
    router.push('/(tabs)/messages');
  };

  const getProgressInsight = () => {
    const recentSessions = fastingHistory.slice(0, 7);
    const completedSessions = recentSessions.filter(s => s.completed).length;
    const completionRate = recentSessions.length > 0 ? (completedSessions / recentSessions.length) * 100 : 0;
    
    if (completionRate >= 80) {
      return { message: 'Excellent consistency! Keep up the great work!', color: currentColors.success };
    } else if (completionRate >= 60) {
      return { message: 'Good progress! Try to maintain consistency.', color: currentColors.warning };
    } else {
      return { message: 'Let&apos;s work on building consistency together.', color: currentColors.danger };
    }
  };

  const quickAdviceTopics = [
    { id: 'hunger', title: 'Managing Hunger', icon: '🍽️' },
    { id: 'energy', title: 'Energy Levels', icon: '⚡' },
    { id: 'plateaus', title: 'Breaking Plateaus', icon: '📈' },
    { id: 'social', title: 'Social Situations', icon: '👥' },
    { id: 'exercise', title: 'Exercise & Fasting', icon: '🏃' },
    { id: 'sleep', title: 'Sleep Quality', icon: '😴' },
  ];

  const handleSelectPlan = (planId: string) => {
    Alert.alert(
      'Select Fasting Plan',
      'Are you sure you want to switch to this plan?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Select',
          onPress: () => setFastingPlan(planId),
        },
      ]
    );
  };

  const getMessageIcon = (type: string) => {
    switch (type) {
      case 'recommendation':
        return <Target size={20} color={currentColors.primary} />;
      case 'motivation':
        return <Zap size={20} color={currentColors.success} />;
      case 'tip':
        return <Sparkles size={20} color={currentColors.info} />;
      case 'warning':
        return <MessageCircle size={20} color={currentColors.warning} />;
      default:
        return <Bot size={20} color={currentColors.text} />;
    }
  };

  const getMessageColor = (type: string) => {
    switch (type) {
      case 'recommendation':
        return currentColors.primary;
      case 'motivation':
        return currentColors.success;
      case 'tip':
        return currentColors.info;
      case 'warning':
        return currentColors.warning;
      default:
        return currentColors.text;
    }
  };

  const progressInsight = getProgressInsight();

  return (
    <ScrollView style={[styles.container, { backgroundColor: currentColors.background }]} showsVerticalScrollIndicator={false}>
      <View style={[styles.header, { backgroundColor: currentColors.card }]}>
        <View style={[styles.headerIcon, { backgroundColor: currentColors.primary }]}>
          <Bot size={32} color={currentColors.white} />
        </View>
        <Text style={[styles.headerTitle, { color: currentColors.text }]}>🤖 AI Fasting Coach</Text>
        <Text style={[styles.headerSubtitle, { color: currentColors.textSecondary }]}>
          Get personalized recommendations and guidance for your fasting journey
        </Text>
      </View>

      {/* Progress Insight */}
      <Card style={styles.insightCard}>
        <View style={styles.insightContent}>
          <View style={styles.insightHeader}>
            <TrendingUp size={20} color={progressInsight.color} />
            <Text style={[styles.insightTitle, { color: currentColors.text }]}>Your Progress</Text>
          </View>
          <Text style={[styles.insightMessage, { color: progressInsight.color }]}>
            {progressInsight.message}
          </Text>
          <Text style={[styles.insightStats, { color: currentColors.textSecondary }]}>
            {fastingHistory.length} total sessions • {fastingHistory.filter(s => s.completed).length} completed
          </Text>
        </View>
      </Card>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[
            styles.actionButton, 
            styles.primaryActionButton,
            { 
              backgroundColor: isGenerating ? currentColors.textSecondary : currentColors.primary,
              shadowColor: currentColors.primary,
            },
            isGenerating && { opacity: 0.8 }
          ]}
          onPress={handleGenerateRecommendation}
          disabled={isGenerating}
        >
          <View style={[styles.actionButtonIcon, { backgroundColor: currentColors.white }]}>
            {isGenerating ? (
              <Bot size={20} color={currentColors.primary} />
            ) : (
              <Target size={20} color={currentColors.primary} />
            )}
          </View>
          <View style={styles.actionButtonContent}>
            <Text style={[styles.actionButtonTitle, { color: currentColors.white }]}>
              {isGenerating ? '🤖 Analyzing Your Data...' : '🎯 Get AI Analysis'}
            </Text>
            <Text style={[styles.actionButtonSubtitle, { color: currentColors.white, opacity: 0.9 }]}>
              {isGenerating ? 'Please wait...' : 'Personalized insights & recommendations'}
            </Text>
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.actionButton, 
            styles.secondaryActionButton,
            { 
              backgroundColor: currentColors.card, 
              borderColor: currentColors.primary,
              shadowColor: currentColors.primary,
            }
          ]}
          onPress={handleChatRedirect}
        >
          <View style={[styles.actionButtonIcon, { backgroundColor: currentColors.primaryLight }]}>
            <MessageCircle size={20} color={currentColors.primary} />
          </View>
          <View style={styles.actionButtonContent}>
            <Text style={[styles.actionButtonTitle, { color: currentColors.primary }]}>💬 Chat with Coach</Text>
            <Text style={[styles.actionButtonSubtitle, { color: currentColors.textSecondary }]}>
              Ask questions & get instant advice
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Quick Advice Topics */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: currentColors.text }]}>💡 Quick Advice Topics</Text>
          <Text style={[styles.sectionSubtitle, { color: currentColors.textSecondary }]}>
            Get instant AI-powered tips on common fasting challenges
          </Text>
        </View>
        <View style={styles.topicsGrid}>
          {quickAdviceTopics.map((topic) => (
            <TouchableOpacity
              key={topic.id}
              style={[
                styles.topicCard, 
                { 
                  backgroundColor: currentColors.card,
                  borderColor: isGenerating ? currentColors.textSecondary : currentColors.border,
                  shadowColor: currentColors.primary,
                },
                isGenerating && { opacity: 0.6 }
              ]}
              onPress={() => handleStartReminding(topic.title)}
              disabled={isGenerating}
            >
              <View style={[styles.topicIconContainer, { backgroundColor: isGenerating ? currentColors.textSecondary : currentColors.primaryLight }]}>
                <Text style={styles.topicIcon}>{topic.icon}</Text>
              </View>
              <Text style={[styles.topicTitle, { color: isGenerating ? currentColors.textSecondary : currentColors.text }]}>{topic.title}</Text>
              {isGenerating && (
                <View style={[styles.loadingOverlay, { backgroundColor: 'rgba(0,0,0,0.7)' }]}>
                  <Text style={[styles.loadingText, { color: currentColors.white }]}>🤖 Thinking...</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {currentPlan && (
        <Card style={styles.currentPlanCard}>
          <View style={styles.planHeader}>
            <Calendar size={24} color={currentColors.primary} />
            <Text style={[styles.planTitle, { color: currentColors.text }]}>Current Plan</Text>
          </View>
          <Text style={[styles.planName, { color: currentColors.primary }]}>{currentPlan.name}</Text>
          <Text style={[styles.planDescription, { color: currentColors.textSecondary }]}>{currentPlan.description}</Text>
          <View style={styles.planDetails}>
            <Text style={[styles.planDetail, { color: currentColors.textSecondary }]}>Duration: {currentPlan.duration} days</Text>
            <Text style={[styles.planDetail, { color: currentColors.textSecondary }]}>Difficulty: {currentPlan.difficulty}</Text>
          </View>
          <View style={styles.planRecommendations}>
            <Text style={[styles.recommendationsTitle, { color: currentColors.text }]}>Key Recommendations:</Text>
            {currentPlan.recommendations.slice(0, 2).map((rec, index) => (
              <Text key={index} style={[styles.recommendationItem, { color: currentColors.textSecondary }]}>• {rec}</Text>
            ))}
          </View>
        </Card>
      )}

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: currentColors.text }]}>Recommended Plans</Text>
        {fastingPlans.map((plan) => (
          <Card key={plan.id} style={styles.planCard}>
            <View style={styles.planCardHeader}>
              <Text style={[styles.planCardName, { color: currentColors.text }]}>{plan.name}</Text>
              <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(plan.difficulty) }]}>
                <Text style={[styles.difficultyText, { color: currentColors.white }]}>{plan.difficulty}</Text>
              </View>
            </View>
            <Text style={[styles.planCardDescription, { color: currentColors.textSecondary }]}>{plan.description}</Text>
            <View style={styles.planGoals}>
              {plan.goals.map((goalId) => {
                const goal = fastingGoals.find(g => g.id === goalId);
                return goal ? (
                  <View key={goalId} style={[styles.goalTag, { backgroundColor: currentColors.primaryLight }]}>
                    <Text style={[styles.goalText, { color: currentColors.primary }]}>{goal.icon} {goal.name}</Text>
                  </View>
                ) : null;
              })}
            </View>
            <TouchableOpacity
              style={[
                styles.selectPlanButton,
                { backgroundColor: currentColors.primary },
                currentPlan?.id === plan.id && { backgroundColor: currentColors.success }
              ]}
              onPress={() => handleSelectPlan(plan.id)}
              disabled={currentPlan?.id === plan.id}
            >
              <Text style={[styles.selectPlanText, { color: currentColors.white }]}>
                {currentPlan?.id === plan.id ? 'Current Plan' : 'Select Plan'}
              </Text>
            </TouchableOpacity>
          </Card>
        ))}
      </View>

      {coachMessages.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: currentColors.text }]}>Recent Messages</Text>
          {coachMessages.slice(0, 5).map((message) => (
            <Card key={message.id} style={styles.messageCard}>
              <View style={styles.messageHeader}>
                {getMessageIcon(message.type)}
                <Text style={[styles.messageTitle, { color: getMessageColor(message.type) }]}>
                  {message.title}
                </Text>
                <Text style={[styles.messageTime, { color: currentColors.textSecondary }]}>
                  {new Date(message.timestamp).toLocaleDateString()}
                </Text>
              </View>
              <Text style={[styles.messageText, { color: currentColors.text }]}>{message.message}</Text>
              {message.actionable && (
                <View style={[styles.actionableBadge, { backgroundColor: currentColors.primaryLight }]}>
                  <Text style={[styles.actionableText, { color: currentColors.primary }]}>💡 Actionable</Text>
                </View>
              )}
            </Card>
          ))}
        </View>
      )}


      
      <PremiumGate
        visible={gateVisible}
        onClose={closeGate}
        feature={gateFeature}
        featureKey={gateFeatureKey}
        description={gateDescription}
      />
    </ScrollView>
  );
}

function getDifficultyColor(difficulty: string): string {
  switch (difficulty) {
    case 'beginner':
      return '#2DCE89';
    case 'intermediate':
      return '#FB6340';
    case 'advanced':
      return '#F5365C';
    default:
      return '#1A1F36';
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 24,
    alignItems: 'center',
    marginBottom: 8,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  headerIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
    fontWeight: '500',
  },
  insightCard: {
    margin: 20,
    marginTop: 0,
  },
  insightContent: {
    alignItems: 'center',
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  insightMessage: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 4,
  },
  insightStats: {
    fontSize: 12,
    textAlign: 'center',
  },
  actionButtons: {
    paddingHorizontal: 20,
    gap: 16,
    marginBottom: 24,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 20,
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  primaryActionButton: {
    marginBottom: 8,
  },
  secondaryActionButton: {
    borderWidth: 2,
    marginTop: 4,
  },
  actionButtonIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionButtonContent: {
    flex: 1,
  },
  actionButtonTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  actionButtonSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  sectionHeader: {
    marginBottom: 20,
  },
  sectionSubtitle: {
    fontSize: 14,
    marginTop: 4,
    lineHeight: 20,
  },
  topicsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  topicCard: {
    width: '47%',
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
    minHeight: 130,
    justifyContent: 'center',
    borderWidth: 2,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    position: 'relative',
  },
  topicIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  topicIcon: {
    fontSize: 28,
  },
  topicTitle: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 20,
    letterSpacing: 0.3,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  loadingText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  currentPlanCard: {
    margin: 20,
    marginTop: 0,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  planTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  planName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  planDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  planRecommendations: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  recommendationsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  recommendationItem: {
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 2,
  },
  planDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  planDetail: {
    fontSize: 12,
    fontWeight: '500',
  },
  section: {
    padding: 20,
    paddingTop: 0,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  planCard: {
    marginBottom: 16,
  },
  planCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  planCardName: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  planCardDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  planGoals: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  goalTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 4,
  },
  goalText: {
    fontSize: 12,
    fontWeight: '500',
  },
  selectPlanButton: {
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  selectPlanText: {
    fontWeight: '600',
    fontSize: 14,
  },
  messageCard: {
    marginBottom: 12,
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  messageTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
    flex: 1,
  },
  messageTime: {
    fontSize: 12,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  actionableBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  actionableText: {
    fontSize: 11,
    fontWeight: '600',
  },

});