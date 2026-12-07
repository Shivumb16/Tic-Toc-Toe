import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Scoreboard from '../components/Scoreboard';
import GameBoard from '../components/GameBoard';
import GradientButton from '../components/GradientButton';
import ConfirmModal from '../components/ConfirmModal';
import { useGame } from '../context/GameContext';
import { playSound } from '../utils/soundManager';

export default function GameScreen({ navigation }) {
  const {
    theme,
    settings,
    playerNames,
    board,
    currentPlayer,
    gameResult,
    isAiThinking,
    roundId,
    makeMove,
    startNewRound,
    resetScores,
    clearHistory,
    toggleTheme,
    toggleSound
  } = useGame();

  const [confirmState, setConfirmState] = useState({
    visible: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    action: null
  });

  const promptedRoundRef = useRef(0);

  useEffect(() => {
    if (gameResult.status !== 'ongoing' && promptedRoundRef.current !== roundId) {
      const timer = setTimeout(() => {
        promptedRoundRef.current = roundId;
        navigation.navigate('Result');
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [gameResult.status, roundId, navigation]);

  const modeLabel =
    settings.mode === 'ai'
      ? `Single Player · ${settings.difficulty.charAt(0).toUpperCase() + settings.difficulty.slice(1)}`
      : 'Two-Player Mode';

  const openConfirm = (title, message, confirmLabel, action) => {
    setConfirmState({ visible: true, title, message, confirmLabel, action });
  };

  return (
    <LinearGradient colors={theme.gradient} style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={[styles.topBar, { backgroundColor: theme.headerBg, borderColor: 'rgba(198,161,91,0.35)' }]}>
            <TouchableOpacity
              onPress={() => {
                playSound('click', settings.soundEnabled);
                navigation.goBack();
              }}
              style={[styles.iconBtn, { backgroundColor: 'rgba(255,255,255,0.1)' }]}
              accessibilityLabel="Back to Home"
            >
              <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
            </TouchableOpacity>

            <Text style={[styles.headerTitle, { color: '#FFFFFF' }]}>Game Arena</Text>

            <View style={styles.headerRight}>
              <TouchableOpacity onPress={toggleSound} style={[styles.iconBtn, { backgroundColor: 'rgba(255,255,255,0.1)' }]}>
                <Ionicons name={settings.soundEnabled ? 'volume-high' : 'volume-mute'} size={19} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity onPress={toggleTheme} style={[styles.iconBtn, { backgroundColor: 'rgba(255,255,255,0.1)' }]}>
                <Ionicons name={settings.themeMode === 'dark' ? 'sunny' : 'moon'} size={19} color="#C6A15B" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  playSound('click', settings.soundEnabled);
                  navigation.navigate('Settings');
                }}
                style={[styles.iconBtn, { backgroundColor: 'rgba(255,255,255,0.1)' }]}
              >
                <Ionicons name="settings-outline" size={19} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>

          <Scoreboard
            theme={theme}
            playerNames={playerNames}
            scores={settings.scores}
            currentPlayer={currentPlayer}
            gameResult={gameResult}
            isAiThinking={isAiThinking}
            modeLabel={modeLabel}
          />

          {gameResult.status !== 'ongoing' ? (
            <View style={[styles.inlineResult, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.inlineResultText, { color: theme.text }]}>
                {gameResult.status === 'win' ? `${playerNames[gameResult.winner]} Wins!` : "It's a Draw!"}
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('Result')}
                style={[styles.summaryBtn, { backgroundColor: theme.primary }]}
              >
                <Text style={[styles.summaryBtnText, { color: settings.themeMode === 'dark' ? '#172B4D' : '#FFFFFF' }]}>
                  View Result
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}

          <GameBoard
            board={board}
            gameResult={gameResult}
            isAiThinking={isAiThinking}
            onCellPress={makeMove}
            theme={theme}
          />

          <View style={[styles.controlsCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <GradientButton
              title="New Game"
              icon="play"
              colors={theme.primaryGrad}
              textColor={settings.themeMode === 'dark' ? '#172B4D' : '#FFFFFF'}
              onPress={() => {
                playSound('click', settings.soundEnabled);
                startNewRound();
              }}
            />

            <View style={styles.row2}>
              <TouchableOpacity
                onPress={() => {
                  playSound('click', settings.soundEnabled);
                  openConfirm(
                    'Restart Round?',
                    'Clear all moves on the current board without resetting scores?',
                    'Restart',
                    () => startNewRound()
                  );
                }}
                style={[styles.actionBtn, { backgroundColor: '#C6A15B' }]}
              >
                <Ionicons name="refresh" size={17} color="#172B4D" />
                <Text style={[styles.actionBtnText, { color: '#172B4D' }]}>Restart</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  playSound('click', settings.soundEnabled);
                  openConfirm(
                    'Reset All Scores?',
                    'Reset Player X wins, Player O wins, and Draws back to 0?',
                    'Reset',
                    () => resetScores()
                  );
                }}
                style={[styles.actionBtn, { backgroundColor: theme.surfaceSoft, borderWidth: 1, borderColor: theme.border }]}
              >
                <Ionicons name="trash-outline" size={17} color={theme.text} />
                <Text style={[styles.actionBtnText, { color: theme.text }]}>Reset Scores</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={[styles.controlsCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.historyHeader}>
              <Text style={[styles.sectionHeading, { color: theme.text }]}>Match History</Text>
              {settings.history.length > 0 ? (
                <TouchableOpacity
                  onPress={() =>
                    openConfirm(
                      'Clear Match History?',
                      'Remove all saved match history entries?',
                      'Clear',
                      () => clearHistory()
                    )
                  }
                >
                  <Text style={{ color: theme.danger, fontWeight: '700', fontSize: 13 }}>Clear</Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {settings.history.length === 0 ? (
              <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                No matches played yet. Finish a round to record history!
              </Text>
            ) : (
              <View style={{ gap: 8 }}>
                {settings.history.slice(0, 8).map((item) => (
                  <View key={item.id} style={[styles.historyRow, { backgroundColor: theme.surfaceSoft, borderWidth: 1, borderColor: theme.border }]}>
                    <View style={styles.flex}>
                      <Text style={[styles.historyTitle, { color: theme.text }]} numberOfLines={1}>
                        {item.summary}
                      </Text>
                      <Text style={[styles.historyMeta, { color: theme.textMuted }]}>
                        {item.modeLabel} · {item.moves} moves · {item.time}
                      </Text>
                    </View>
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '800',
                        color:
                          item.winner === 'X'
                            ? theme.xColor
                            : item.winner === 'O'
                            ? theme.oColor
                            : theme.textMuted
                      }}
                    >
                      {item.badge}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </ScrollView>

        <ConfirmModal
          visible={confirmState.visible}
          title={confirmState.title}
          message={confirmState.message}
          confirmLabel={confirmState.confirmLabel}
          theme={theme}
          onCancel={() => setConfirmState((prev) => ({ ...prev, visible: false }))}
          onConfirm={() => {
            const fn = confirmState.action;
            setConfirmState((prev) => ({ ...prev, visible: false }));
            if (typeof fn === 'function') fn();
          }}
        />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 32, gap: 14 },
  topBar: { borderRadius: 20, padding: 12, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { fontSize: 17, fontWeight: '800' },
  headerRight: { flexDirection: 'row', gap: 8 },
  iconBtn: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  inlineResult: { borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  inlineResultText: { fontSize: 15, fontWeight: '800' },
  summaryBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10 },
  summaryBtnText: { fontSize: 12, fontWeight: '700' },
  controlsCard: { borderRadius: 20, padding: 16, borderWidth: 1, gap: 12 },
  row2: { flexDirection: 'row', gap: 10 },
  actionBtn: { flex: 1, borderRadius: 12, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  actionBtnText: { fontSize: 14, fontWeight: '700' },
  historyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionHeading: { fontSize: 16, fontWeight: '800' },
  emptyText: { fontSize: 13, textAlign: 'center', paddingVertical: 8 },
  historyRow: { borderRadius: 12, padding: 10, flexDirection: 'row', alignItems: 'center', gap: 10 },
  historyTitle: { fontSize: 13.5, fontWeight: '700' },
  historyMeta: { fontSize: 11.5, marginTop: 2 }
});
