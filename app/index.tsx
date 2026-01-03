import { useEffect } from 'react';
import { router } from 'expo-router';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';
// import * as SecureStore from 'expo-secure-store';

export default function Index() {
    // SecureStore.deleteItemAsync('authToken'); // Pour les tests uniquement, à supprimer plus tard
  useEffect(() => {
    // Rediriger vers splash au démarrage
     const timer = setTimeout(() => {

         router.replace('/(auth)/Splash');
        }, 110);
    
        return () => clearTimeout(timer);
   
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={COLORS.teal} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
  },
});
