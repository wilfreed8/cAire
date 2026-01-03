import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { useAuth } from '@/src/contexts/AuthContext';


// Nécessaire pour Google Auth
WebBrowser.maybeCompleteAuthSession();

// ==================== CONSTANTS ====================

const COLORS = {
  primary: '#1a2c5b',
  primaryMedium: '#2d4a7c',
  secondary: '#4fb3b4',
  accent: '#6bcf9b',
  white: '#FFFFFF',
  error: '#FF6B6B',
  whiteOpacity05: 'rgba(255,255,255,0.05)',
  whiteOpacity10: 'rgba(255,255,255,0.1)',
  whiteOpacity15: 'rgba(255,255,255,0.15)',
  whiteOpacity20: 'rgba(255,255,255,0.2)',
  whiteOpacity30: 'rgba(255,255,255,0.3)',
  whiteOpacity40: 'rgba(255,255,255,0.4)',
  whiteOpacity60: 'rgba(255,255,255,0.6)',
  whiteOpacity70: 'rgba(255,255,255,0.7)',
  whiteOpacity80: 'rgba(255,255,255,0.8)',
  whiteOpacity90: 'rgba(255,255,255,0.9)',
  orbBackground1: 'rgba(255,255,255,0.05)',
  orbBackground2: 'rgba(107,207,155,0.1)',
};

const FONTS = {
  titleLarge: 30,
  titleMedium: 24,
  titleSmall: 20,
  textLarge: 16,
  textMedium: 14,
  textSmall: 12,
  weightBold: '700' as const,
  weightSemiBold: '600' as const,
  weightMedium: '500' as const,
  weightRegular: '400' as const,
};

type AuthView = 'welcome' | 'email-signup' | 'email-signin';

// ==================== ANIMATED BACKGROUND COMPONENT ====================

function AnimatedBackground() {
  const orb1Anim = useRef(new Animated.Value(0)).current;
  const orb2Anim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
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
  }, []);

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

  return (
    <>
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
      <View style={styles.gridPattern} />
    </>
  );
}

// ==================== MAIN COMPONENT ====================

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const { login, register, googleLogin } = useAuth();

  // ==================== GOOGLE AUTH SETUP ====================
  const [request, response, promptAsync] = Google.useAuthRequest({
    // Remplacez par votre Client ID depuis Google Cloud Console
    clientId: 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com',
    iosClientId: 'YOUR_IOS_CLIENT_ID.apps.googleusercontent.com',
    androidClientId: 'YOUR_ANDROID_CLIENT_ID.apps.googleusercontent.com',
  });

  // ==================== STATE ====================
  
  const [authView, setAuthView] = useState<AuthView>('welcome');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  
  // Loading & Error states
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // ==================== ANIMATIONS ====================
  const fadeAnim = useRef(new Animated.Value(1)).current;

  // ==================== VALIDATION ====================

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password: string): boolean => {
    return password.length >= 8;
  };

  const validateSignUp = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (!validatePassword(password)) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateSignIn = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ==================== HANDLERS ====================
  
  const handleViewChange = (newView: AuthView) => {
    // Reset errors when changing views
    setErrors({});
    
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();

    setTimeout(() => {
      setAuthView(newView);
    }, 150);
  };

  const handleSubmit = async () => {
    // Validation
    if (authView === 'email-signup' && !validateSignUp()) {
      return;
    }

    if (authView === 'email-signin' && !validateSignIn()) {
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      if (authView === 'email-signup') {
        // Register
        await register({
          name,
          email,
          password,
          password_confirmation: confirmPassword,
        });

        Alert.alert(
          'Success!',
          'Your account has been created successfully.',
          [
            {
              text: 'Continue',
              onPress: () => {
                // Check if onboarding is completed
                router.replace('/(auth)/Splash');
              },
            },
          ]
        );
      } else if (authView === 'email-signin') {
        // Login
        await login({ email, password });

        // Navigate to dashboard or onboarding based on user status
        router.replace('/(auth)/Onboarding');
      }
    } catch (error: any) {
      console.error('Auth error:', error);

      // Handle API errors
      if (error.errors) {
        // Laravel validation errors
        setErrors(error.errors);
      } else {
        // General error
        Alert.alert(
          'Error',
          error.message || 'An error occurred. Please try again.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    try {
      setLoading(true);
      const result = await promptAsync();

      if (result.type === 'success') {
        const { authentication } = result;

        // Get user info from Google
        const userInfoResponse = await fetch(
          'https://www.googleapis.com/userinfo/v2/me',
          {
            headers: { Authorization: `Bearer ${authentication?.accessToken}` },
          }
        );

        const userInfo = await userInfoResponse.json();

        // Send to backend
        await googleLogin({
          google_id: userInfo.id,
          name: userInfo.name,
          email: userInfo.email,
          avatar: userInfo.picture,
        });

        Alert.alert(
          'Welcome!',
          'You have successfully signed in with Google.',
          [
            {
              text: 'Continue',
              onPress: () => router.replace('/(auth)/Splash'),
            },
          ]
        );
      }
    } catch (error: any) {
      console.error('Google auth error:', error);
      Alert.alert(
        'Error',
        'Failed to sign in with Google. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  // ==================== RENDER METHODS ====================

  const renderWelcomeView = () => (
    <Animated.View style={[styles.viewContainer, { opacity: fadeAnim }]}>
      {/* Logo */}
      <View style={styles.logoContainer}>
        <MaterialCommunityIcons name="brain" size={40} color={COLORS.white} />
      </View>

      {/* Title */}
      <View style={styles.titleContainer}>
        <Text style={styles.title}>Welcome to your wellness journey</Text>
        <Text style={styles.subtitle}>
          Begin your path to better mental health and emotional balance
        </Text>
      </View>

      {/* CTA Buttons */}
      <View style={styles.ctaContainer}>
        {/* Google Button - Primary CTA */}
        <Pressable
          style={({ pressed }) => [
            styles.googleButton,
            pressed && styles.buttonPressed,
            loading && styles.buttonDisabled,
          ]}
          onPress={handleGoogleAuth}
          disabled={loading}
          android_ripple={{ color: COLORS.whiteOpacity20 }}
        >
          {loading ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <>
              <Ionicons name="logo-google" size={24} color={COLORS.primary} />
              <Text style={styles.googleButtonText}>Continue with Google</Text>
            </>
          )}
        </Pressable>

        {/* Divider */}
        <View style={styles.dividerContainer}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Email Sign-up Button */}
        <Pressable
          style={({ pressed }) => [
            styles.emailButton,
            pressed && styles.buttonPressed,
            loading && styles.buttonDisabled,
          ]}
          onPress={() => handleViewChange('email-signup')}
          disabled={loading}
          android_ripple={{ color: COLORS.whiteOpacity10 }}
        >
          <Ionicons name="mail-outline" size={20} color={COLORS.white} />
          <Text style={styles.emailButtonText}>Create account with email</Text>
        </Pressable>
      </View>

      {/* Privacy Card */}
      <View style={styles.privacyCard}>
        <View style={styles.privacyContent}>
          <Ionicons
            name="shield-checkmark-outline"
            size={20}
            color={COLORS.accent}
            style={styles.privacyIcon}
          />
          <Text style={styles.privacyText}>
            <Text style={styles.privacyBold}>Your privacy matters.</Text> We use
            bank-level encryption to protect your data and never share your personal
            information.
          </Text>
        </View>
      </View>

      {/* Sign In Link */}
      <View style={styles.signInContainer}>
        <Text style={styles.signInText}>Already have an account? </Text>
        <Pressable onPress={() => handleViewChange('email-signin')} disabled={loading}>
          <Text style={styles.signInLink}>Sign in</Text>
        </Pressable>
      </View>
    </Animated.View>
  );

  const renderSignUpView = () => (
    <Animated.View style={[styles.viewContainer, { opacity: fadeAnim }]}>
      {/* Back Button */}
      <Pressable
        style={styles.backButton}
        onPress={() => handleViewChange('welcome')}
        disabled={loading}
      >
        <Ionicons name="arrow-back" size={20} color={COLORS.whiteOpacity80} />
        <Text style={styles.backButtonText}>Back</Text>
      </Pressable>

      {/* Form Card */}
      <View style={styles.formCard}>
        <Text style={styles.formTitle}>Create your account</Text>
        <Text style={styles.formSubtitle}>Join thousands on their wellness journey</Text>

        <View style={styles.formContainer}>
          {/* Name Field */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={[styles.input, errors.name && styles.inputError]}
              placeholder="Enter your full name"
              placeholderTextColor={COLORS.whiteOpacity40}
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (errors.name) {
                  setErrors({ ...errors, name: '' });
                }
              }}
              autoCapitalize="words"
              editable={!loading}
            />
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
          </View>

          {/* Email Field */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Email Address</Text>
            <View style={styles.inputWithIcon}>
              <Ionicons
                name="mail-outline"
                size={20}
                color={COLORS.whiteOpacity40}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.inputWithIconField, errors.email && styles.inputError]}
                placeholder="your@email.com"
                placeholderTextColor={COLORS.whiteOpacity40}
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (errors.email) {
                    setErrors({ ...errors, email: '' });
                  }
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
              />
            </View>
            {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
          </View>

          {/* Password Field */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputWithIcon}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color={COLORS.whiteOpacity40}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.inputWithIconField, errors.password && styles.inputError]}
                placeholder="Create a secure password"
                placeholderTextColor={COLORS.whiteOpacity40}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errors.password) {
                    setErrors({ ...errors, password: '' });
                  }
                }}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                editable={!loading}
              />
              <Pressable
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={COLORS.whiteOpacity40}
                />
              </Pressable>
            </View>
            {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
          </View>

          {/* Confirm Password Field */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Confirm Password</Text>
            <View style={styles.inputWithIcon}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color={COLORS.whiteOpacity40}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.inputWithIconField, errors.confirmPassword && styles.inputError]}
                placeholder="Re-enter your password"
                placeholderTextColor={COLORS.whiteOpacity40}
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  if (errors.confirmPassword) {
                    setErrors({ ...errors, confirmPassword: '' });
                  }
                }}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                editable={!loading}
              />
              <Pressable
                style={styles.eyeIcon}
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                disabled={loading}
              >
                <Ionicons
                  name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={COLORS.whiteOpacity40}
                />
              </Pressable>
            </View>
            {errors.confirmPassword && (
              <Text style={styles.errorText}>{errors.confirmPassword}</Text>
            )}
          </View>

          {/* Privacy Notice */}
          <View style={styles.privacyNotice}>
            <Ionicons
              name="shield-checkmark-outline"
              size={16}
              color={COLORS.accent}
              style={styles.privacyNoticeIcon}
            />
            <Text style={styles.privacyNoticeText}>
              We protect your data with 256-bit encryption. Your information will
              never be shared without your consent. By creating an account, you agree
              to receive wellness insights and updates.
            </Text>
          </View>

          {/* Submit Button */}
          <Pressable
            style={({ pressed }) => [
              styles.submitButton,
              pressed && styles.buttonPressed,
              loading && styles.buttonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={loading}
            android_ripple={{ color: COLORS.whiteOpacity20 }}
          >
            <LinearGradient
              colors={[COLORS.accent, COLORS.secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.submitButtonGradient}
            >
              {loading ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <>
                  <Text style={styles.submitButtonText}>Create my account</Text>
                  <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
                </>
              )}
            </LinearGradient>
          </Pressable>
        </View>

        {/* Terms */}
        <Text style={styles.termsText}>
          By continuing, you agree to our{' '}
          <Text style={styles.termsLink}>Terms of Service</Text>
          {' '}and{' '}
          <Text style={styles.termsLink}>Privacy Policy</Text>
        </Text>
      </View>
    </Animated.View>
  );

  const renderSignInView = () => (
    <Animated.View style={[styles.viewContainer, { opacity: fadeAnim }]}>
      {/* Back Button */}
      <Pressable
        style={styles.backButton}
        onPress={() => handleViewChange('welcome')}
        disabled={loading}
      >
        <Ionicons name="arrow-back" size={20} color={COLORS.whiteOpacity80} />
        <Text style={styles.backButtonText}>Back</Text>
      </Pressable>

      {/* Form Card */}
      <View style={styles.formCard}>
        <Text style={styles.formTitle}>Welcome back</Text>
        <Text style={styles.formSubtitle}>Continue your wellness journey</Text>

        <View style={styles.formContainer}>
          {/* Email Field */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Email Address</Text>
            <View style={styles.inputWithIcon}>
              <Ionicons
                name="mail-outline"
                size={20}
                color={COLORS.whiteOpacity40}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.inputWithIconField, errors.email && styles.inputError]}
                placeholder="your@email.com"
                placeholderTextColor={COLORS.whiteOpacity40}
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (errors.email) {
                    setErrors({ ...errors, email: '' });
                  }
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
              />
            </View>
            {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
          </View>

          {/* Password Field */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputWithIcon}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color={COLORS.whiteOpacity40}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.inputWithIconField, errors.password && styles.inputError]}
                placeholder="Enter your password"
                placeholderTextColor={COLORS.whiteOpacity40}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errors.password) {
                    setErrors({ ...errors, password: '' });
                  }
                }}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                editable={!loading}
              />
              <Pressable
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={COLORS.whiteOpacity40}
                />
              </Pressable>
            </View>
            {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
          </View>

          {/* Forgot Password */}
          <View style={styles.forgotPasswordContainer}>
            <Pressable disabled={loading}>
              <Text style={styles.forgotPasswordText}>Forgot password?</Text>
            </Pressable>
          </View>

          {/* Submit Button */}
          <Pressable
            style={({ pressed }) => [
              styles.submitButton,
              pressed && styles.buttonPressed,
              loading && styles.buttonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={loading}
            android_ripple={{ color: COLORS.whiteOpacity20 }}
          >
            <LinearGradient
              colors={[COLORS.accent, COLORS.secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.submitButtonGradient}
            >
              {loading ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <>
                  <Text style={styles.submitButtonText}>Sign in</Text>
                  <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
                </>
              )}
            </LinearGradient>
          </Pressable>
        </View>

        {/* Divider */}
        <View style={styles.dividerContainer}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Google Sign-in */}
        <Pressable
          style={({ pressed }) => [
            styles.googleSignInButton,
            pressed && styles.buttonPressed,
            loading && styles.buttonDisabled,
          ]}
          onPress={handleGoogleAuth}
          disabled={loading}
          android_ripple={{ color: COLORS.whiteOpacity10 }}
        >
          {loading ? (
            <ActivityIndicator size="small" color={COLORS.white} />
          ) : (
            <>
              <Ionicons name="logo-google" size={20} color={COLORS.white} />
              <Text style={styles.googleSignInText}>Continue with Google</Text>
            </>
          )}
        </Pressable>

        {/* Sign Up Link */}
        <View style={styles.signUpContainer}>
          <Text style={styles.signUpText}>Don't have an account? </Text>
          <Pressable onPress={() => handleViewChange('email-signup')} disabled={loading}>
            <Text style={styles.signUpLink}>Sign up</Text>
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );

  // ==================== MAIN RENDER ====================

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryMedium, COLORS.secondary]}
        style={styles.gradient}
      >
        <AnimatedBackground />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={[
              styles.scrollContent,
              {
                paddingTop: Platform.OS === 'android' ? insets.top + 20 : 40,
                paddingBottom: Platform.OS === 'android' ? Math.max(insets.bottom, 20) + 20 : 40,
              },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.content}>
              {authView === 'welcome' && renderWelcomeView()}
              {authView === 'email-signup' && renderSignUpView()}
              {authView === 'email-signin' && renderSignInView()}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        {/* Bottom Safe Area for Android */}
        {Platform.OS === 'android' && insets.bottom > 0 && (
          <View
            style={[
              styles.bottomSafeArea,
              {
                height: insets.bottom,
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
  },

  // ========== BACKGROUND ELEMENTS ==========
  backgroundOrb1: {
    position: 'absolute',
    top: 80,
    left: 40,
    width: 256,
    height: 256,
    backgroundColor: COLORS.orbBackground1,
    borderRadius: 128,
  },
  backgroundOrb2: {
    position: 'absolute',
    bottom: 80,
    right: 40,
    width: 320,
    height: 320,
    backgroundColor: COLORS.orbBackground2,
    borderRadius: 160,
  },
  gridPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.05,
  },

  // ========== KEYBOARD & SCROLL ==========
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  content: {
    width: '100%',
    maxWidth: 448,
    alignSelf: 'center',
  },

  // ========== VIEW CONTAINER ==========
  viewContainer: {
    width: '100%',
  },

  // ========== LOGO ==========
  logoContainer: {
    width: 80,
    height: 80,
    backgroundColor: COLORS.whiteOpacity15,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.whiteOpacity30,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },

  // ========== TITLE ==========
  titleContainer: {
    alignItems: 'center',
    marginBottom: 48,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: FONTS.titleLarge,
    fontWeight: FONTS.weightBold,
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 38,
  },
  subtitle: {
    fontSize: FONTS.textLarge,
    color: COLORS.whiteOpacity70,
    textAlign: 'center',
    lineHeight: 24,
  },

  // ========== CTA BUTTONS ==========
  ctaContainer: {
    marginBottom: 24,
  },
  googleButton: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  googleButtonText: {
    fontSize: FONTS.textLarge,
    fontWeight: FONTS.weightMedium,
    color: COLORS.primary,
    marginLeft: 12,
  },
  emailButton: {
    backgroundColor: COLORS.whiteOpacity10,
    borderWidth: 1,
    borderColor: COLORS.whiteOpacity30,
    borderRadius: 24,
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emailButtonText: {
    fontSize: FONTS.textLarge,
    fontWeight: FONTS.weightMedium,
    color: COLORS.white,
    marginLeft: 12,
  },

  // ========== DIVIDER ==========
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.whiteOpacity20,
  },
  dividerText: {
    fontSize: FONTS.textMedium,
    color: COLORS.whiteOpacity60,
    paddingHorizontal: 16,
  },

  // ========== PRIVACY CARD ==========
  privacyCard: {
    backgroundColor: COLORS.whiteOpacity05,
    borderWidth: 1,
    borderColor: COLORS.whiteOpacity20,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  privacyContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  privacyIcon: {
    marginTop: 2,
    marginRight: 12,
  },
  privacyText: {
    flex: 1,
    fontSize: FONTS.textMedium,
    color: COLORS.whiteOpacity90,
    lineHeight: 20,
  },
  privacyBold: {
    fontWeight: FONTS.weightMedium,
  },

  // ========== SIGN IN/UP LINKS ==========
  signInContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  signInText: {
    fontSize: FONTS.textMedium,
    color: COLORS.whiteOpacity70,
  },
  signInLink: {
    fontSize: FONTS.textMedium,
    color: COLORS.accent,
    fontWeight: FONTS.weightMedium,
    textDecorationLine: 'underline',
  },
  signUpContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },
  signUpText: {
    fontSize: FONTS.textMedium,
    color: COLORS.whiteOpacity70,
  },
  signUpLink: {
    fontSize: FONTS.textMedium,
    color: COLORS.accent,
    fontWeight: FONTS.weightMedium,
    textDecorationLine: 'underline',
  },

  // ========== BACK BUTTON ==========
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    alignSelf: 'flex-start',
  },
  backButtonText: {
    fontSize: FONTS.textMedium,
    color: COLORS.whiteOpacity80,
    marginLeft: 8,
  },

  // ========== FORM CARD ==========
  formCard: {
    backgroundColor: COLORS.whiteOpacity10,
    borderWidth: 1,
    borderColor: COLORS.whiteOpacity20,
    borderRadius: 24,
    padding: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  formTitle: {
    fontSize: FONTS.titleMedium,
    fontWeight: FONTS.weightBold,
    color: COLORS.white,
    marginBottom: 8,
  },
  formSubtitle: {
    fontSize: FONTS.textMedium,
    color: COLORS.whiteOpacity70,
    marginBottom: 24,
  },
  formContainer: {
    gap: 20,
  },

  // ========== FORM FIELDS ==========
  fieldContainer: {
    gap: 8,
  },
  label: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightMedium,
    color: COLORS.white,
  },
  input: {
    backgroundColor: COLORS.whiteOpacity10,
    borderWidth: 1,
    borderColor: COLORS.whiteOpacity20,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: FONTS.textLarge,
    color: COLORS.white,
  },
  inputWithIcon: {
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    left: 16,
    top: 14,
    zIndex: 1,
  },
  inputWithIconField: {
    backgroundColor: COLORS.whiteOpacity10,
    borderWidth: 1,
    borderColor: COLORS.whiteOpacity20,
    borderRadius: 16,
    paddingVertical: 14,
    paddingLeft: 48,
    paddingRight: 48,
    fontSize: FONTS.textLarge,
    color: COLORS.white,
  },
  eyeIcon: {
    position: 'absolute',
    right: 16,
    top: 14,
    zIndex: 1,
  },
  inputError: {
    borderColor: COLORS.error,
  },
  errorText: {
    fontSize: FONTS.textSmall,
    color: COLORS.error,
    marginTop: 4,
  },

  // ========== PRIVACY NOTICE ==========
  privacyNotice: {
    backgroundColor: COLORS.whiteOpacity05,
    borderWidth: 1,
    borderColor: COLORS.whiteOpacity10,
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  privacyNoticeIcon: {
    marginTop: 2,
    marginRight: 8,
  },
  privacyNoticeText: {
    flex: 1,
    fontSize: FONTS.textSmall,
    color: COLORS.whiteOpacity70,
    lineHeight: 18,
  },

  // ========== SUBMIT BUTTON ==========
  submitButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 4,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  submitButtonText: {
    fontSize: FONTS.textLarge,
    fontWeight: FONTS.weightMedium,
    color: COLORS.white,
  },

  // ========== GOOGLE SIGN-IN BUTTON ==========
  googleSignInButton: {
    backgroundColor: COLORS.whiteOpacity10,
    borderWidth: 1,
    borderColor: COLORS.whiteOpacity30,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleSignInText: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightMedium,
    color: COLORS.white,
    marginLeft: 12,
  },

  // ========== FORGOT PASSWORD ==========
  forgotPasswordContainer: {
    alignItems: 'flex-end',
  },
  forgotPasswordText: {
    fontSize: FONTS.textMedium,
    color: COLORS.accent,
    textDecorationLine: 'underline',
  },

  // ========== TERMS ==========
  termsText: {
    fontSize: FONTS.textSmall,
    color: COLORS.whiteOpacity40,
    textAlign: 'center',
    marginTop: 24,
    lineHeight: 18,
  },
  termsLink: {
    color: COLORS.accent,
    textDecorationLine: 'underline',
  },

  // ========== BUTTON STATES ==========
  buttonPressed: {
    opacity: 0.8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },

  // ========== ANDROID SAFE AREA ==========
  bottomSafeArea: {
    backgroundColor: 'transparent',
  },
});