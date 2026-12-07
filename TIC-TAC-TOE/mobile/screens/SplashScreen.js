import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Logo from '../components/Logo';
import { useGame } from '../context/GameContext';

export default function SplashScreen({ navigation }) {
  const { isLoaded } = useGame();
  const scaleAnim = useRef(new Animated.Value(0.75)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const taglineSlide = useRef(new Animated.Value(18)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const navigatedRef = useRef(false);

  const proceedToHome = () => {
    if (navigatedRef.current) return;
    navigatedRef.current = true;
    navigation.replace('Home');
  };

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, friction: 6, useNativeDriver: true }),
      Animated.timing(opacityAnim, { toValue: 1, duration: 750, useNativeDriver: true }),
      Animated.sequence([
        Animated.delay(450),
        Animated.parallel([
          Animated.timing(taglineOpacity, { toValue: 1, duration: 750, useNativeDriver: true }),
          Animated.timing(taglineSlide, {
            toValue: 0,
            duration: 750,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true
          })
        ])
      ]),
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 8000,
        easing: Easing.linear,
        useNativeDriver: false
      })
    ]).start();
  }, [scaleAnim, opacityAnim, taglineOpacity, taglineSlide, progressAnim]);

  useEffect(() => {
    if (!isLoaded) return;
    const timer = setTimeout(() => {
      proceedToHome();
    }, 8000);
    return () => clearTimeout(timer);
  }, [isLoaded]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%']
  });

  return (
    <LinearGradient colors={['#172B4D', '#1D3052', '#0E1624']} style={styles.container}>
      <Animated.View style={[styles.centerBox, { opacity: opacityAnim, transform: [{ scale: scaleAnim }] }]}>
        <Logo size={160} />

        <Animated.Text
          style={[
            styles.tagline,
            { opacity: taglineOpacity, transform: [{ translateY: taglineSlide }] }
          ]}
        >
          NAMM GAME
        </Animated.Text>

        <Text style={styles.subtitle}>TIC TAC TOE · Classic Strategy Arena</Text>

        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressBar, { width: progressWidth }]} />
        </View>

        <TouchableOpacity
          style={styles.skipBtn}
          onPress={proceedToHome}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Skip startup intro"
        >
          <Text style={styles.skipBtnText}>Skip Intro</Text>
        </TouchableOpacity>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  centerBox: { alignItems: 'center' },
  tagline: {
    marginTop: 26,
    fontSize: 30,
    fontWeight: '900',
    color: '#E9C178',
    letterSpacing: 6
  },
  subtitle: {
    marginTop: 8,
    fontSize: 15,
    fontWeight: '700',
    color: 'rgba(248, 246, 240, 0.9)'
  },
  progressTrack: {
    marginTop: 26,
    width: 240,
    height: 8,
    padding: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    overflow: 'hidden'
  },
  progressBar: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#C6A15B'
  },
  skipBtn: {
    marginTop: 22,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(198, 161, 91, 0.45)',
    backgroundColor: 'rgba(255, 255, 255, 0.06)'
  },
  skipBtnText: { color: '#F8F6F0', fontSize: 12, fontWeight: '700' }
});
