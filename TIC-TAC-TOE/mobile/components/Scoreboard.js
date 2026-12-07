import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

function getInitials(name) {
  const parts = String(name || 'P').trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase() || 'P';
}

export default function Scoreboard({
  theme,
  playerNames,
  scores,
  currentPlayer,
  gameResult,
  isAiThinking,
  modeLabel
}) {
  const totalGames = scores.X + scores.O + scores.draw;
  const xActive =
    (gameResult.status === 'ongoing' && currentPlayer === 'X') ||
    (gameResult.status === 'win' && gameResult.winner === 'X');
  const oActive =
    (gameResult.status === 'ongoing' && currentPlayer === 'O') ||
    (gameResult.status === 'win' && gameResult.winner === 'O');

  let statusText = `${playerNames[currentPlayer]}'s Turn (${currentPlayer})`;
  if (isAiThinking) statusText = `${playerNames[currentPlayer]} is thinking...`;
  else if (gameResult.status === 'win') statusText = `${playerNames[gameResult.winner]} Wins!`;
  else if (gameResult.status === 'draw') statusText = "It's a Draw!";

  const isOTone =
    (gameResult.status === 'ongoing' && currentPlayer === 'O') ||
    (gameResult.status === 'win' && gameResult.winner === 'O');

  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <View style={styles.metaRow}>
        <Text style={[styles.pillText, { color: theme.textMuted }]}>{modeLabel}</Text>
        <Text style={[styles.pillText, { color: theme.textMuted }]}>Games: {totalGames}</Text>
      </View>

      <View style={[styles.turnBanner, { backgroundColor: isOTone ? theme.oTint : theme.xTint }]}>
        <Text style={[styles.turnText, { color: isOTone ? theme.oColor : theme.xColor }]} numberOfLines={1}>
          {statusText}
        </Text>
      </View>

      <View style={styles.grid}>
        <View
          style={[
            styles.tile,
            {
              backgroundColor: xActive ? theme.xTint : theme.surfaceSoft,
              borderColor: xActive ? theme.xColor : 'transparent'
            }
          ]}
        >
          <View style={[styles.avatar, { backgroundColor: theme.xColor }]}>
            <Text style={styles.avatarText}>{getInitials(playerNames.X)}</Text>
          </View>
          <Text style={[styles.name, { color: theme.textMuted }]} numberOfLines={1}>
            {playerNames.X}
          </Text>
          <Text style={[styles.symbol, { color: theme.xColor }]}>X</Text>
          <Text style={[styles.score, { color: theme.text }]}>{scores.X}</Text>
        </View>

        <View style={[styles.tile, { backgroundColor: theme.surfaceSoft, borderColor: 'transparent' }]}>
          <View style={[styles.avatar, { backgroundColor: '#64748B' }]}>
            <Text style={styles.avatarText}>VS</Text>
          </View>
          <Text style={[styles.name, { color: theme.textMuted }]}>Draws</Text>
          <Text style={[styles.symbol, { color: theme.textMuted }]}>—</Text>
          <Text style={[styles.score, { color: theme.text }]}>{scores.draw}</Text>
        </View>

        <View
          style={[
            styles.tile,
            {
              backgroundColor: oActive ? theme.oTint : theme.surfaceSoft,
              borderColor: oActive ? theme.oColor : 'transparent'
            }
          ]}
        >
          <View style={[styles.avatar, { backgroundColor: theme.oColor }]}>
            <Text style={styles.avatarText}>{getInitials(playerNames.O)}</Text>
          </View>
          <Text style={[styles.name, { color: theme.textMuted }]} numberOfLines={1}>
            {playerNames.O}
          </Text>
          <Text style={[styles.symbol, { color: theme.oColor }]}>O</Text>
          <Text style={[styles.score, { color: theme.text }]}>{scores.O}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 22, padding: 16, borderWidth: 1 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  pillText: { fontSize: 12, fontWeight: '700' },
  turnBanner: { alignItems: 'center', justifyContent: 'center', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14, marginBottom: 12 },
  turnText: { fontSize: 14, fontWeight: '800' },
  grid: { flexDirection: 'row', gap: 8 },
  tile: { flex: 1, borderRadius: 16, paddingVertical: 10, paddingHorizontal: 6, alignItems: 'center', borderWidth: 2 },
  avatar: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  avatarText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  name: { fontSize: 11, fontWeight: '600', marginBottom: 2 },
  symbol: { fontSize: 14, fontWeight: '800' },
  score: { fontSize: 22, fontWeight: '800' }
});
