import React, { useState, useRef, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Bot, Send, MessageCircle, Sparkles, Target, Zap, X } from 'lucide-react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useFasting } from '@/hooks/fasting-store';
import { usePremium } from '@/hooks/use-premium';
import { useTheme } from '@/hooks/theme-context';
import { PremiumGate } from '@/components/PremiumGate';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Purchases from 'react-native-purchases';

type Message = {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  type?: 'recommendation' | 'tip' | 'motivation' | 'warning';
};

export default function MessagesScreen() {
  const { question } = useLocalSearchParams<{ question?: string }>();
  const {
    settings,
    currentPlan,
    coachMessages,
    weightHistory,
    measurementHistory,
    fastingHistory,
    addCoachMessage,
  } = useFasting();
  const { colors: currentColors } = useTheme();
  const { requirePremium, gateVisible, gateFeature, gateFeatureKey, gateDescription, closeGate } = usePremium();
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: '👋 Hi! I\'m your AI fasting coach. Ask me anything about intermittent fasting, nutrition, or your progress!',
      isUser: false,
      timestamp: new Date(),
      type: 'motivation'
    }
  ]);
  const [inputText, setInputText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const scrollViewRef = useRef<ScrollView>(null);
  
  const quickQuestions = [
    { id: 'hunger', text: 'How to manage hunger?', icon: '🍽️' },
    { id: 'energy', text: 'Boost energy levels?', icon: '⚡' },
    { id: 'plateaus', text: 'Break weight plateaus?', icon: '📈' },
    { id: 'exercise', text: 'Exercise while fasting?', icon: '🏃' },
  ];
  
  useEffect(() => {
    // Load recent coach messages as conversation history
    if (coachMessages.length > 0) {
      const recentMessages = coachMessages.slice(0, 3).map((msg, index) => ({
        id: `coach-${index}`,
        text: msg.message,
        isUser: false,
        timestamp: new Date(msg.timestamp),
        type: msg.type as any
      }));
      setMessages(prev => [...prev, ...recentMessages]);
    }
  }, []);
  
  useEffect(() => {
    // Handle pre-filled question from navigation params
    if (question && typeof question === 'string') {
      setInputText(question);
      // Auto-send the question after a short delay
      setTimeout(() => {
        sendMessage(question);
      }, 500);
    }
  }, [question]);
  
  useEffect(() => {
    // Auto scroll to bottom when new messages are added
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);
  

  const FIRST_MESSAGE_KEY = 'first_message_done';

  const handleStartReminding = async (messageText: string) => {
    try {
      // Check if this is the first fasting session
      const firstFastingDone = await AsyncStorage.getItem(FIRST_MESSAGE_KEY);
  
      if (!firstFastingDone) {
        // ✅ First fasting session is free
        console.log('✅ First fasting is free');

        //allow to chat
        sendMessage(messageText)
        await AsyncStorage.setItem(FIRST_MESSAGE_KEY, 'true');
        return;
      }
  
      // Check RevenueCat subscription
      const customerInfo = await Purchases.getCustomerInfo();
  
      if (typeof customerInfo.entitlements.active['Pro'] !== 'undefined') {
        // ✅ Premium user → allow fasting
        console.log('👑 Premium user → start fasting');
        //allow to chat
        sendMessage(messageText)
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

  const sendMessage = async (messageText: string) => {
    if (!messageText.trim()) return;
    
    if (!requirePremium('AI Coach Chat', 'ADVANCED_ANALYTICS', 'Chat with your AI coach for personalized advice and support')) {
      return;
    }
    
    const userMessage: Message = {
      id: Date.now().toString(),
      text: messageText.trim(),
      isUser: true,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);
    
    try {
      const response = await fetch('https://toolkit.rork.com/text/llm/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: 'You are an AI intermittent fasting coach. Answer questions about fasting, provide encouragement, and give personalized advice. Be supportive, knowledgeable, and concise. Keep responses under 150 words.'
            },
            {
              role: 'user',
              content: `User question: ${messageText}\n\nContext: Current plan: ${currentPlan?.name || 'None'}, Weight entries: ${weightHistory.length}, Recent fasting sessions: ${fastingHistory.slice(0, 5).length}`
            }
          ]
        })
      });
      
      const data = await response.json();
      
      if (data.completion) {
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: data.completion,
          isUser: false,
          timestamp: new Date(),
          type: 'recommendation'
        };
        
        setMessages(prev => [...prev, aiMessage]);
        
        // Also add to coach messages for history
        addCoachMessage({
          type: 'recommendation',
          title: 'Chat Response',
          message: `Q: ${messageText}\n\nA: ${data.completion}`,
          actionable: false,
        });
      }
    } catch (error) {
      console.error('Error sending message:', error);
      Alert.alert('Error', 'Failed to send message. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleQuickQuestion = (question: string) => {
    sendMessage(question);
  };
  
  const getMessageIcon = (type?: string) => {
    switch (type) {
      case 'recommendation':
        return <Target size={16} color={currentColors.primary} />;
      case 'motivation':
        return <Zap size={16} color={currentColors.success} />;
      case 'tip':
        return <Sparkles size={16} color={currentColors.info} />;
      case 'warning':
        return <MessageCircle size={16} color={currentColors.warning} />;
      default:
        return <Bot size={16} color={currentColors.primary} />;
    }
  };
  
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  
  return (
    <KeyboardAvoidingView 
      style={[styles.container, { backgroundColor: currentColors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* Messages */}
      <ScrollView 
        ref={scrollViewRef}
        style={styles.messagesContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.messagesContent}
      >
        {messages.map((message) => (
          <View key={message.id} style={[
            styles.messageWrapper,
            message.isUser ? styles.userMessageWrapper : styles.aiMessageWrapper
          ]}>
            <View style={[
              styles.messageBubble,
              message.isUser 
                ? [styles.userMessage, { backgroundColor: currentColors.primary }]
                : [styles.aiMessage, { backgroundColor: currentColors.card }]
            ]}>
              {!message.isUser && (
                <View style={styles.messageHeader}>
                  {getMessageIcon(message.type)}
                  <Text style={[styles.aiLabel, { color: currentColors.primary }]}>AI Coach</Text>
                </View>
              )}
              <Text style={[
                styles.messageText,
                { color: message.isUser ? currentColors.white : currentColors.text }
              ]}>
                {message.text}
              </Text>
              <Text style={[
                styles.messageTime,
                { color: message.isUser ? currentColors.white : currentColors.textSecondary },
                message.isUser && { opacity: 0.8 }
              ]}>
                {formatTime(message.timestamp)}
              </Text>
            </View>
          </View>
        ))}
        
        {isLoading && (
          <View style={[styles.messageWrapper, styles.aiMessageWrapper]}>
            <View style={[styles.messageBubble, styles.aiMessage, { backgroundColor: currentColors.card }]}>
              <View style={styles.messageHeader}>
                <Bot size={16} color={currentColors.primary} />
                <Text style={[styles.aiLabel, { color: currentColors.primary }]}>AI Coach</Text>
              </View>
              <View style={styles.typingIndicator}>
                <View style={[styles.typingDot, { backgroundColor: currentColors.textSecondary }]} />
                <View style={[styles.typingDot, { backgroundColor: currentColors.textSecondary }]} />
                <View style={[styles.typingDot, { backgroundColor: currentColors.textSecondary }]} />
              </View>
            </View>
          </View>
        )}
      </ScrollView>
      
      {/* Quick Questions */}
      {messages.length <= 4 && (
        <View style={[styles.quickQuestions, { backgroundColor: currentColors.card }]}>
          <Text style={[styles.quickQuestionsTitle, { color: currentColors.text }]}>💡 Quick Questions</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickQuestionsScroll}>
            {quickQuestions.map((question) => (
              <TouchableOpacity
                key={question.id}
                style={[
                  styles.quickQuestionButton,
                  { backgroundColor: currentColors.primaryLight, borderColor: currentColors.primary }
                ]}
                onPress={() => handleQuickQuestion(question.text)}
                disabled={isLoading}
              >
                <Text style={styles.quickQuestionIcon}>{question.icon}</Text>
                <Text style={[styles.quickQuestionText, { color: currentColors.primary }]}>
                  {question.text}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
      
      {/* Input */}
      <View style={[styles.inputContainer, { backgroundColor: currentColors.card }]}>
        <View style={[styles.inputWrapper, { backgroundColor: currentColors.background, borderColor: currentColors.border }]}>
          <TextInput
            style={[styles.textInput, { color: currentColors.text }]}
            placeholder="Ask your coach anything..."
            placeholderTextColor={currentColors.textSecondary}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
            editable={!isLoading}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              { backgroundColor: inputText.trim() && !isLoading ? currentColors.primary : currentColors.border }
            ]}
            onPress={() => handleStartReminding(inputText)}
            disabled={!inputText.trim() || isLoading}
          >
            <Send size={18} color={inputText.trim() && !isLoading ? currentColors.white : currentColors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>
      
      <PremiumGate
        visible={gateVisible}
        onClose={closeGate}
        feature={gateFeature}
        featureKey={gateFeatureKey}
        description={gateDescription}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    paddingBottom: 8,
  },
  messageWrapper: {
    marginBottom: 16,
  },
  userMessageWrapper: {
    alignItems: 'flex-end',
  },
  aiMessageWrapper: {
    alignItems: 'flex-start',
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 16,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  userMessage: {
    borderBottomRightRadius: 8,
  },
  aiMessage: {
    borderBottomLeftRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  aiLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 6,
  },
  messageTime: {
    fontSize: 11,
    alignSelf: 'flex-end',
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
    opacity: 0.6,
  },
  quickQuestions: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  quickQuestionsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  quickQuestionsScroll: {
    flexDirection: 'row',
  },
  quickQuestionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 12,
    borderWidth: 1,
  },
  quickQuestionIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  quickQuestionText: {
    fontSize: 13,
    fontWeight: '500',
  },
  inputContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: Platform.OS === 'ios' ? 34 : 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 12,
  },
  textInput: {
    flex: 1,
    paddingVertical: 8,
    maxHeight: 100,
    fontSize: 16,
    lineHeight: 22,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});