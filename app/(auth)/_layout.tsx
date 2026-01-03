import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade',
      }}
    >
      <Stack.Screen name="test"/>
      <Stack.Screen name="Splash" />
      <Stack.Screen name="Auth" />
      <Stack.Screen name="Onboarding" />
      <Stack.Screen name="Chekin" />
      <Stack.Screen name="Coaching" />
      <Stack.Screen name="Community" />
      <Stack.Screen name="Trends" />
      
    </Stack>
  );
}
