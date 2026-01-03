import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  Platform,
  Pressable,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
const { width, height } = Dimensions.get('window');

// ==================== CONSTANTS ====================

const COLORS = {
  primary: '#1a2c5b',
  primaryMedium: '#2d4a7c',
  secondary: '#4fb3b4',
  accent: '#6bcf9b',
  white: '#FFFFFF',
  whiteOpacity05: 'rgba(255,255,255,0.05)',
  whiteOpacity10: 'rgba(255,255,255,0.1)',
  whiteOpacity70: 'rgba(255,255,255,0.7)',
  whiteOpacity90: 'rgba(255,255,255,0.9)',
};

const FONTS = {
  titleLarge: 42,
  textLarge: 18,
  textMedium: 16,
  weightBold: '700' as const,
  weightSemiBold: '600' as const,
  weightMedium: '500' as const,
  weightRegular: '400' as const,
};

// ==================== MAIN COMPONENT ====================

export default function SplashScreen() {
  const onComplete = async ()=>{
 try {
        const token = await SecureStore.getItemAsync('authToken');
        if (token) {
          router.replace('/(auth)/Dashboard');
          return;
        }
      } catch (error) {
        console.error('Error checking token:', error);
      }
    router.replace("/(auth)/Auth");
  }
  const insets = useSafeAreaInsets();
  // ==================== ANIMATIONS ====================
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const fadeInAnim = useRef(new Animated.Value(0)).current;
  const dot1Anim = useRef(new Animated.Value(0)).current;
  const dot2Anim = useRef(new Animated.Value(0)).current;
  const dot3Anim = useRef(new Animated.Value(0)).current;
  const orb1Anim = useRef(new Animated.Value(0)).current;
  const orb2Anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Logo breathing/pulse animation
     
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Glow pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Fade in content
    Animated.timing(fadeInAnim, {
      toValue: 1,
      duration: 800,
      delay: 200,
      useNativeDriver: true,
    }).start();

    // Loading dots animation
    const dotAnimation = Animated.loop(
      Animated.stagger(200, [
        Animated.sequence([
          Animated.timing(dot1Anim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(dot1Anim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(dot2Anim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(dot2Anim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(dot3Anim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(dot3Anim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
        ]),
      ])
    );

    // Start loading dots after a delay
    setTimeout(() => {
      dotAnimation.start();
    }, 1000);

    // Background orb animations
    Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(orb1Anim, {
            toValue: 1,
            duration: 8000,
            useNativeDriver: true,
          }),
          Animated.timing(orb1Anim, {
            toValue: 0,
            duration: 8000,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(orb2Anim, {
            toValue: 1,
            duration: 10000,
            useNativeDriver: true,
          }),
          Animated.timing(orb2Anim, {
            toValue: 0,
            duration: 10000,
            useNativeDriver: true,
          }),
        ]),
      ])
    ).start();

    // Auto-complete after 3 seconds
    const timer = setTimeout(() => {
      if (onComplete) {
        
        onComplete();
      }
    }, 2000);

    return () => {
      clearTimeout(timer);
    };
  }, []);

  // Interpolate animations
  const orb1TranslateX = orb1Anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 30],
  });

  const orb1TranslateY = orb1Anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -20],
  });

  const orb1Scale = orb1Anim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1.1, 1],
  });

  const orb2TranslateX = orb2Anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -30],
  });

  const orb2TranslateY = orb2Anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 20],
  });

  const orb2Scale = orb2Anim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1.15, 1],
  });

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  });

  const dot1Opacity = dot1Anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 1],
  });

  const dot2Opacity = dot2Anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 1],
  });

  const dot3Opacity = dot3Anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 1],
  });

  // ==================== RENDER ====================

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryMedium, COLORS.secondary]}
        style={styles.gradient}
      >
        {/* Animated Background Orbs */}
        <Animated.View
          style={[
            styles.backgroundOrb1,
            {
              transform: [
                { translateX: orb1TranslateX },
                { translateY: orb1TranslateY },
                { scale: orb1Scale },
              ],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.backgroundOrb2,
            {
              transform: [
                { translateX: orb2TranslateX },
                { translateY: orb2TranslateY },
                { scale: orb2Scale },
              ],
            },
          ]}
        />

        {/* Grid Pattern Overlay */}
        <View style={styles.gridPattern} />

        {/* Main Content */}
        <View
          style={[
            styles.content,
            {
              // Add safe area padding for Android
              paddingTop: Platform.OS === 'android' ? insets.top + 40 : 40,
              paddingBottom: Platform.OS === 'android' ? insets.bottom + 40 : 40,
            },
          ]}
        >
          {/* Logo Container with Breathing Animation */}
          <Animated.View
            style={[
              styles.logoContainer,
              {
                opacity: fadeInAnim,
                transform: [{ scale: pulseAnim }],
              },
            ]}
          >
            {/* Outer Glow Rings */}
            <Animated.View
              style={[
                styles.glowRing,
                styles.glowRingOuter,
                { opacity: glowOpacity },
              ]}
            />
            <Animated.View
              style={[
                styles.glowRing,
                styles.glowRingMiddle,
                { opacity: glowOpacity },
              ]}
            />

            {/* Logo Background */}
            <View style={styles.logoBackground}>
              <View style={styles.logoInner}>
                <MaterialCommunityIcons name="brain" size={80} color={COLORS.white} />
              </View>
            </View>
          </Animated.View>

          {/* App Name */}
          <Animated.Text
            style={[
              styles.appName,
              {
                opacity: fadeInAnim,
              },
            ]}
          >
            MindWell
          </Animated.Text>

          {/* Tagline */}
          <Animated.Text
            style={[
              styles.tagline,
              {
                opacity: fadeInAnim,
              },
            ]}
          >
            Understand today. Feel better tomorrow.
          </Animated.Text>

          {/* Loading Dots */}
          <View style={styles.loadingContainer}>
            <Animated.View
              style={[
                styles.loadingDot,
                {
                  opacity: dot1Opacity,
                  transform: [
                    {
                      scale: dot1Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 1.3],
                      }),
                    },
                  ],
                },
              ]}
            />
            <Animated.View
              style={[
                styles.loadingDot,
                {
                  opacity: dot2Opacity,
                  transform: [
                    {
                      scale: dot2Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 1.3],
                      }),
                    },
                  ],
                },
              ]}
            />
            <Animated.View
              style={[
                styles.loadingDot,
                {
                  opacity: dot3Opacity,
                  transform: [
                    {
                      scale: dot3Anim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 1.3],
                      }),
                    },
                  ],
                },
              ]}
            />
          </View>
        </View>

        {/* Bottom Safe Area for Android */}
        {Platform.OS === 'android' && (
          <View
            style={[
              styles.bottomSafeArea,
              {
                height: Math.max(insets.bottom, 0),
              },
            ]}
          />
        )}
      </LinearGradient>
    </View>
  );
}

// ==================== STYLES ====================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    position: 'relative',
  },

  // ========== BACKGROUND ORBS ==========
  backgroundOrb1: {
    position: 'absolute',
    top: height * 0.1,
    left: width * 0.1,
    width: 256,
    height: 256,
    borderRadius: 128,
    backgroundColor: COLORS.whiteOpacity05,
  },
  backgroundOrb2: {
    position: 'absolute',
    bottom: height * 0.15,
    right: width * 0.1,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(107, 207, 155, 0.1)',
  },

  // ========== GRID PATTERN ==========
  gridPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.05,
    backgroundColor: 'transparent',
  },

  // ========== MAIN CONTENT ==========
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },

  // ========== LOGO ==========
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
    position: 'relative',
  },
  glowRing: {
    position: 'absolute',
    borderRadius: 1000,
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: COLORS.accent,
  },
  glowRingOuter: {
    width: 220,
    height: 220,
    borderWidth: 1,
    opacity: 0.3,
  },
  glowRingMiddle: {
    width: 190,
    height: 190,
    borderWidth: 1.5,
    opacity: 0.5,
  },
  logoBackground: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: COLORS.whiteOpacity10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: COLORS.whiteOpacity10,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  logoInner: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(107, 207, 155, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ========== TEXT ==========
  appName: {
    fontSize: FONTS.titleLarge,
    fontWeight: FONTS.weightBold,
    color: COLORS.white,
    marginBottom: 16,
    letterSpacing: 1,
    textAlign: 'center',
  },
  tagline: {
    fontSize: FONTS.textLarge,
    fontWeight: FONTS.weightMedium,
    color: COLORS.whiteOpacity90,
    textAlign: 'center',
    lineHeight: 28,
    paddingHorizontal: 30,
    marginBottom: 60,
  },

  // ========== LOADING DOTS ==========
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    position: 'absolute',
    bottom: Platform.OS === 'android' ? 80 : 60,
  },
  loadingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.white,
  },

  // ========== ANDROID SAFE AREA ==========
  bottomSafeArea: {
    backgroundColor: 'transparent',
  },
});