import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import GradientButton from '../components/GradientButton';
import { useGame } from '../context/GameContext';
import { playSound } from '../utils/soundManager';

export default function SettingsScreen({ navigation }) {
  const { theme, settings, updateSettings, startNewRound } = useGame();

  const [p1Name, setP1Name] = useState(settings.player1Name);
  const [p2Name, setP2Name] = useState(settings.player2Name);
  const [mode, setMode] = useState(settings.mode);
  const [difficulty, setDifficulty] = useState(settings.difficulty);
  const [humanSymbol, setHumanSymbol] = useState(settings.humanSymbol);
  const [soundEnabled, setSoundEnabled] = useState(settings.soundEnabled);
  const [hapticsEnabled, setHapticsEnabled] = useState(settings.hapticsEnabled);
  const [darkMode, setDarkMode] = useState(settings.themeMode === 'dark');

  const handleSave = () => {
    playSound('click', soundEnabled);
    updateSettings({
      player1Name: p1Name.trim() || 'Player 1',
      player2Name: p2Name.trim() || 'Player 2',
      mode,
      difficulty,
      humanSymbol,
      soundEnabled,
      hapticsEnabled,
      themeMode: darkMode ? 'dark' : 'light'
    });
    startNewRound(mode, difficulty);
    navigation.goBack();
  };

  return (
    <LinearGradient colors={theme.gradient} style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={[styles.topBar, { backgroundColor: theme.headerBg, borderColor: 'rgba(198,161,91,0.35)' }]}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.iconBtn, { backgroundColor: 'rgba(255,255,255,0.1)' }]}>
              <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: '#FFFFFF' }]}>Settings &amp; Profiles</Text>
            <View style={{ width: 38 }} />
          </View>

          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.label, { color: theme.textMuted }]}>Player 1 Name</Text>
            <TextInput
              value={p1Name}
              onChangeText={setP1Name}
              maxLength={16}
              placeholder="Player 1"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, { backgroundColor: theme.surfaceSoft, color: theme.text, borderColor: theme.border }]}
            />

            {mode === 'pvp' ? (
              <>
                <Text style={[styles.label, { color: theme.textMuted, marginTop: 14 }]}>Player 2 Name</Text>
                <TextInput
                  value={p2Name}
                  onChangeText={setP2Name}
                  maxLength={16}
                  placeholder="Player 2"
                  placeholderTextColor={theme.textMuted}
                  style={[styles.input, { backgroundColor: theme.surfaceSoft, color: theme.text, borderColor: theme.border }]}
                />
              </>
            ) : null}

            <Text style={[styles.label, { color: theme.textMuted, marginTop: 16 }]}>Game Mode</Text>
            <View style={[styles.segRow, { backgroundColor: theme.surfaceSoft }]}>
              {[
                { key: 'ai', label: 'Single Player (AI)' },
                { key: 'pvp', label: 'Two Player' }
              ].map((item) => (
                <TouchableOpacity
                  key={item.key}
                  onPress={() => setMode(item.key)}
                  style={[styles.segBtn, mode === item.key && { backgroundColor: theme.card }]}
                >
                  <Text style={[styles.segText, { color: mode === item.key ? theme.primary : theme.textMuted }]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {mode === 'ai' ? (
              <>
                <Text style={[styles.label, { color: theme.textMuted, marginTop: 16 }]}>AI Difficulty</Text>
                <View style={[styles.segRow, { backgroundColor: theme.surfaceSoft }]}>
                  {['easy', 'medium', 'hard'].map((level) => (
                    <TouchableOpacity
                      key={level}
                      onPress={() => setDifficulty(level)}
                      style={[styles.segBtn, difficulty === level && { backgroundColor: theme.card }]}
                    >
                      <Text style={[styles.segText, { color: difficulty === level ? theme.primary : theme.textMuted }]}>
                        {level.charAt(0).toUpperCase() + level.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            ) : null}

            <Text style={[styles.label, { color: theme.textMuted, marginTop: 16 }]}>Your Symbol (vs AI)</Text>
            <View style={[styles.segRow, { backgroundColor: theme.surfaceSoft }]}>
              {[
                { key: 'X', label: 'X (Navy) · First', color: theme.xColor },
                { key: 'O', label: 'O (Gold) · Second', color: theme.oColor }
              ].map((item) => (
                <TouchableOpacity
                  key={item.key}
                  onPress={() => setHumanSymbol(item.key)}
                  style={[styles.segBtn, humanSymbol === item.key && { backgroundColor: theme.card }]}
                >
                  <Text style={[styles.segText, { color: humanSymbol === item.key ? item.color : theme.textMuted }]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={{ marginTop: 18, gap: 10 }}>
              <View style={[styles.switchRow, { backgroundColor: theme.surfaceSoft, borderColor: theme.border }]}>
                <Text style={[styles.switchText, { color: theme.text }]}>Sound Effects</Text>
                <Switch value={soundEnabled} onValueChange={setSoundEnabled} />
              </View>
              <View style={[styles.switchRow, { backgroundColor: theme.surfaceSoft, borderColor: theme.border }]}>
                <Text style={[styles.switchText, { color: theme.text }]}>Haptic Vibration</Text>
                <Switch value={hapticsEnabled} onValueChange={setHapticsEnabled} />
              </View>
              <View style={[styles.switchRow, { backgroundColor: theme.surfaceSoft, borderColor: theme.border }]}>
                <Text style={[styles.switchText, { color: theme.text }]}>Dark Mode</Text>
                <Switch value={darkMode} onValueChange={setDarkMode} />
              </View>
            </View>

            <GradientButton
              title="Save & Apply"
              icon="checkmark-circle-outline"
              colors={theme.primaryGrad}
              textColor={settings.themeMode === 'dark' ? '#172B4D' : '#FFFFFF'}
              onPress={handleSave}
              style={{ marginTop: 20 }}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 32, gap: 14 },
  topBar: { borderRadius: 20, padding: 12, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconBtn: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '800' },
  card: { borderRadius: 20, padding: 18, borderWidth: 1 },
  label: { fontSize: 13, fontWeight: '700', marginBottom: 6 },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15, fontWeight: '600' },
  segRow: { flexDirection: 'row', padding: 5, borderRadius: 12, gap: 6 },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: 'center' },
  segText: { fontSize: 12.5, fontWeight: '700' },
  switchRow: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  switchText: { fontSize: 14, fontWeight: '700' }
});
