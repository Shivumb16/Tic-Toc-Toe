import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Logo from '../components/Logo';
import GradientButton from '../components/GradientButton';
import { useGame } from '../context/GameContext';
import { playSound } from '../utils/soundManager';

export default function HomeScreen({ navigation }) {
  const { theme, settings, startNewRound, updateSettings, toggleTheme, toggleSound } = useGame();

  const handleStartSingle = () => {
    playSound('click', settings.soundEnabled);
    startNewRound('ai', settings.difficulty);
    navigation.navigate('Game');
  };

  const handleStartTwo = () => {
    playSound('click', settings.soundEnabled);
    startNewRound('pvp', null);
    navigation.navigate('Game');
  };

  const handleQuickStart = () => {
    playSound('click', settings.soundEnabled);
    startNewRound(settings.mode, settings.difficulty);
    navigation.navigate('Game');
  };

  return (
    <LinearGradient colors={theme.gradient} style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={[styles.headerCard, { backgroundColor: theme.headerBg, borderColor: 'rgba(198,161,91,0.35)' }]}>
            <View style={styles.brandRow}>
              <Logo size={46} />
              <View>
                <Text style={[styles.brandTitle, { color: theme.headerText }]}>TIC TAC TOE</Text>
                <Text style={[styles.brandSub, { color: theme.headerAccent }]}>Challenge Your Friends!</Text>
              </View>
            </View>

            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={toggleSound}
                style={[styles.iconBtn, { backgroundColor: 'rgba(255,255,255,0.1)' }]}
                accessibilityLabel="Toggle Sound"
              >
                <Ionicons name={settings.soundEnabled ? 'volume-high' : 'volume-mute'} size={20} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={toggleTheme}
                style={[styles.iconBtn, { backgroundColor: 'rgba(255,255,255,0.1)' }]}
                accessibilityLabel="Toggle Theme"
              >
                <Ionicons name={settings.themeMode === 'dark' ? 'sunny' : 'moon'} size={20} color="#C6A15B" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  playSound('click', settings.soundEnabled);
                  navigation.navigate('Settings');
                }}
                style={[styles.iconBtn, { backgroundColor: 'rgba(255,255,255,0.1)' }]}
                accessibilityLabel="Open Settings"
              >
                <Ionicons name="settings-outline" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.heroTitle, { color: theme.text }]}>
              Welcome Back, {settings.player1Name || 'Player 1'}!
            </Text>
            <Text style={[styles.heroBody, { color: theme.textMuted }]}>
              Challenge an intelligent AI or battle friends in classic Two-Player Pass &amp; Play with custom profiles and live scoreboards.
            </Text>
            <GradientButton
              title="Start Game"
              icon="play"
              colors={theme.primaryGrad}
              textColor={settings.themeMode === 'dark' ? '#172B4D' : '#FFFFFF'}
              onPress={handleQuickStart}
              style={{ marginTop: 14 }}
            />
          </View>

          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.modeHead}>
              <View style={[styles.modeIcon, { backgroundColor: '#172B4D' }]}>
                <Ionicons name="hardware-chip-outline" size={24} color="#FFFFFF" />
              </View>
              <View style={styles.flex}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>Single Player</Text>
                <Text style={[styles.cardSub, { color: theme.textMuted }]}>Player vs Computer AI</Text>
              </View>
            </View>

            <View style={[styles.diffRow, { backgroundColor: theme.surfaceSoft }]}>
              {['easy', 'medium', 'hard'].map((level) => {
                const active = settings.difficulty === level;
                return (
                  <TouchableOpacity
                    key={level}
                    onPress={() => {
                      playSound('click', settings.soundEnabled);
                      updateSettings({ difficulty: level });
                    }}
                    style={[styles.diffPill, active && { backgroundColor: theme.card }]}
                  >
                    <Text style={[styles.diffText, { color: active ? theme.primary : theme.textMuted }]}>
                      {level.charAt(0).toUpperCase() + level.slice(1)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <GradientButton
              title="Play vs Computer"
              icon="game-controller-outline"
              colors={theme.primaryGrad}
              textColor={settings.themeMode === 'dark' ? '#172B4D' : '#FFFFFF'}
              onPress={handleStartSingle}
            />
          </View>

          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.modeHead}>
              <View style={[styles.modeIcon, { backgroundColor: '#C6A15B' }]}>
                <Ionicons name="people-outline" size={24} color="#172B4D" />
              </View>
              <View style={styles.flex}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>Two Player</Text>
                <Text style={[styles.cardSub, { color: theme.textMuted }]}>Pass &amp; Play on Same Device</Text>
              </View>
            </View>

            <View style={[styles.profileBar, { backgroundColor: theme.surfaceSoft, borderColor: theme.border }]}>
              <Text style={{ color: theme.xColor, fontWeight: '700', fontSize: 13 }}>X: {settings.player1Name}</Text>
              <Text style={{ color: theme.textMuted, fontWeight: '700', fontSize: 12 }}>vs</Text>
              <Text style={{ color: theme.oColor, fontWeight: '700', fontSize: 13 }}>O: {settings.player2Name}</Text>
            </View>

            <GradientButton
              title="Play Two Player"
              icon="people"
              colors={['#C6A15B', '#B08A42']}
              textColor="#172B4D"
              onPress={handleStartTwo}
            />
          </View>

          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="help-circle-outline" size={20} color={theme.primary} />
              <Text style={[styles.cardTitle, { color: theme.text }]}>Game Instructions</Text>
            </View>
            <Text style={[styles.infoLine, { color: theme.textMuted }]}>
              • Players alternate placing X (Navy) and O (Champagne Gold) on the 3×3 grid.
            </Text>
            <Text style={[styles.infoLine, { color: theme.textMuted }]}>
              • Player X always takes the opening turn of every round.
            </Text>
            <Text style={[styles.infoLine, { color: theme.textMuted }]}>
              • Align 3 marks horizontally, vertically, or diagonally to win!
            </Text>
          </View>

          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="information-circle-outline" size={20} color={theme.primary} />
              <Text style={[styles.cardTitle, { color: theme.text }]}>About the Game</Text>
            </View>
            <Text style={[styles.infoLine, { color: theme.textMuted }]}>
              TIC TAC TOE – Ultimate Gaming App shares classic Ivory, Oxford Navy &amp; Champagne Gold aesthetics, AI Minimax strategy, and match history across Web and Android.
            </Text>

            <TouchableOpacity
              onPress={() => {
                playSound('click', settings.soundEnabled);
                navigation.navigate('Settings');
              }}
              style={[styles.softBtn, { backgroundColor: theme.surfaceSoft, borderColor: theme.border }]}
            >
              <Ionicons name="options-outline" size={18} color={theme.text} />
              <Text style={[styles.softBtnText, { color: theme.text }]}>Customize Players &amp; Settings</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 32, gap: 16 },
  headerCard: { borderRadius: 20, padding: 14, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandTitle: { fontSize: 17, fontWeight: '900' },
  brandSub: { fontSize: 12, fontWeight: '600' },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  card: { borderRadius: 20, padding: 18, borderWidth: 1 },
  heroTitle: { fontSize: 22, fontWeight: '900', marginBottom: 6 },
  heroBody: { fontSize: 14, lineHeight: 20 },
  modeHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  modeIcon: { width: 46, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 18, fontWeight: '800' },
  cardSub: { fontSize: 13, fontWeight: '600' },
  diffRow: { flexDirection: 'row', padding: 5, borderRadius: 12, gap: 6, marginBottom: 14 },
  diffPill: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center' },
  diffText: { fontSize: 13, fontWeight: '700' },
  profileBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, padding: 10, borderRadius: 12, borderWidth: 1, marginBottom: 14 },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  infoLine: { fontSize: 13.5, lineHeight: 20, marginBottom: 6 },
  softBtn: { marginTop: 10, borderRadius: 12, borderWidth: 1, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  softBtnText: { fontSize: 14, fontWeight: '700' }
});
