import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import GradientButton from '../components/GradientButton';
import { useGame } from '../context/GameContext';
import { playSound } from '../utils/soundManager';

export default function ResultScreen({ navigation }) {
  const { theme, settings, playerNames, gameResult, startNewRound } = useGame();
  const scaleAnim = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, { toValue: 1, friction: 6, useNativeDriver: true }).start();
  }, [scaleAnim]);

  const isWin = gameResult.status === 'win';
  const title = isWin ? `${playerNames[gameResult.winner]} Wins!` : "It's a Draw!";
  const subtitle = isWin
    ? `Victory with ${gameResult.winner} in three in a row!`
    : 'Well matched! Play again to break the tie.';

  const badgeBg = isWin
    ? gameResult.winner === 'X'
      ? theme.xTint
      : theme.oTint
    : theme.surfaceSoft;
  const badgeColor = isWin
    ? gameResult.winner === 'X'
      ? theme.xColor
      : theme.oColor
    : theme.textMuted;

  return (
    <LinearGradient colors={theme.gradient} style={styles.flex}>
      <SafeAreaView style={styles.center}>
        <Animated.View
          style={[
            styles.card,
            { backgroundColor: theme.card, borderColor: theme.border, transform: [{ scale: scaleAnim }] }
          ]}
        >
          <View style={[styles.badge, { backgroundColor: badgeBg }]}>
            <Ionicons name={isWin ? 'trophy' : 'people'} size={36} color={badgeColor} />
          </View>

          <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>{subtitle}</Text>

          <View style={styles.statsRow}>
            <View style={[styles.statPill, { backgroundColor: theme.xTint }]}>
              <Text style={[styles.statLabel, { color: theme.textMuted }]} numberOfLines={1}>
                {playerNames.X}
              </Text>
              <Text style={[styles.statVal, { color: theme.xColor }]}>{settings.scores.X}</Text>
            </View>
            <View style={[styles.statPill, { backgroundColor: theme.surfaceSoft, borderWidth: 1, borderColor: theme.border }]}>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>Draws</Text>
              <Text style={[styles.statVal, { color: theme.text }]}>{settings.scores.draw}</Text>
            </View>
            <View style={[styles.statPill, { backgroundColor: theme.oTint }]}>
              <Text style={[styles.statLabel, { color: theme.textMuted }]} numberOfLines={1}>
                {playerNames.O}
              </Text>
              <Text style={[styles.statVal, { color: theme.oColor }]}>{settings.scores.O}</Text>
            </View>
          </View>

          <GradientButton
            title="Play Again"
            icon="play"
            colors={theme.primaryGrad}
            textColor={settings.themeMode === 'dark' ? '#172B4D' : '#FFFFFF'}
            onPress={() => {
              playSound('click', settings.soundEnabled);
              startNewRound();
              navigation.goBack();
            }}
            style={{ width: '100%', marginTop: 8 }}
          />

          <View style={styles.secondaryRow}>
            <TouchableOpacity
              onPress={() => {
                playSound('click', settings.soundEnabled);
                navigation.goBack();
              }}
              style={[styles.softBtn, { backgroundColor: theme.surfaceSoft, borderWidth: 1, borderColor: theme.border }]}
            >
              <Text style={[styles.softBtnText, { color: theme.text }]}>View Board</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                playSound('click', settings.soundEnabled);
                navigation.popToTop();
              }}
              style={[styles.softBtn, { backgroundColor: theme.surfaceSoft, borderWidth: 1, borderColor: theme.border }]}
            >
              <Text style={[styles.softBtnText, { color: theme.text }]}>Home</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 380, borderRadius: 24, padding: 24, borderWidth: 1, alignItems: 'center', gap: 12 },
  badge: { width: 74, height: 74, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '900', textAlign: 'center' },
  subtitle: { fontSize: 14, textAlign: 'center' },
  statsRow: { width: '100%', flexDirection: 'row', gap: 8, marginTop: 4 },
  statPill: { flex: 1, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 6, alignItems: 'center' },
  statLabel: { fontSize: 11.5, fontWeight: '600' },
  statVal: { fontSize: 20, fontWeight: '800', marginTop: 2 },
  secondaryRow: { width: '100%', flexDirection: 'row', gap: 10 },
  softBtn: { flex: 1, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  softBtnText: { fontSize: 14, fontWeight: '700' }
});
