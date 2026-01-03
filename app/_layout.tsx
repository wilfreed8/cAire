import { AuthProvider } from '@/src/contexts/AuthContext';
import { BlurView } from 'expo-blur';
import { Stack } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function RootLayout() {
    const insets = useSafeAreaInsets();
  return (
    <GestureHandlerRootView style={{ flex: 1 ,paddingTop: Platform.OS === 'android' ? insets.top : 0,backgroundColor:"transparent" }}> 
      <AuthProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
        }}
      >
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
      </Stack>
      {Platform.OS === 'android' && insets.bottom > 0 && (
                <BlurView
                  style={[
                    styles.bottomSafeArea,
                    { height: insets.bottom }
                  ]}
                  intensity={100}
                />
              )}
              </AuthProvider>
    </GestureHandlerRootView>
  );
}

const styles = {
    bottomSafeArea: {
      
      backgroundColor: 'transparent',
    },
  };