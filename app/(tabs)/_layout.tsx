import { Tabs } from "expo-router";
import { Clock, History, Settings, Bot, Scale, Bell, MessageCircle } from "lucide-react-native";
import React from "react";

import { useTheme } from "@/hooks/theme-context";
import { AuthGuard } from "@/components/AuthGuard";

export default function TabLayout() {
  const { colors } = useTheme();
  
  // Check if Supabase is configured
  const isSupabaseConfigured = process.env.EXPO_PUBLIC_SUPABASE_URL && process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  
  const TabsComponent = (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        headerShown: true,
        headerStyle: {
          backgroundColor: colors.card,
        },
        headerTintColor: colors.text,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          elevation: 0,
          shadowOpacity: 0,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Fast",
          tabBarIcon: ({ color }) => <Clock size={24} color={color} />,
          headerTitle: "Intermittent Fasting",
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: "History",
          tabBarIcon: ({ color }) => <History size={24} color={color} />,
          headerTitle: "Fasting History",
        }}
      />
      <Tabs.Screen
        name="coach"
        options={{
          title: "AI Coach",
          tabBarIcon: ({ color }) => <Bot size={24} color={color} />,
          headerTitle: "AI Coach",
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: "Messages",
          tabBarIcon: ({ color }) => <MessageCircle size={24} color={color} />,
          headerTitle: "AI Coach Chat",
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: "Progress",
          tabBarIcon: ({ color }) => <Scale size={24} color={color} />,
          headerTitle: "Progress Tracking",
        }}
      />
      <Tabs.Screen
        name="reminders"
        options={{
          title: "Reminders",
          tabBarIcon: ({ color }) => <Bell size={24} color={color} />,
          headerTitle: "Fasting Reminders",
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color }) => <Settings size={24} color={color} />,
          headerTitle: "Settings",
        }}
      />
      </Tabs>
  );
  
  // If Supabase is not configured, skip AuthGuard
  if (!isSupabaseConfigured) {
    console.log('Supabase not configured, skipping AuthGuard');
    return TabsComponent;
  }
  
  return (
    <AuthGuard>
      {TabsComponent}
    </AuthGuard>
  );
}