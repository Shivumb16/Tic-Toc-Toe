import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';

function BoardCell({ value, isWinning, disabled, onPress, size, theme, winner }) {
  const popAnim = useRef(new Animated.Value(value ? 1 : 0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (value) {
      popAnim.setValue(0.3);
      Animated.spring(popAnim, {
        toValue: 1,
        friction: 5,
        tension: 140,
        useNativeDriver: true
      }).start();
    } else {
      popAnim.setValue(0);
    }
  }, [value, popAnim]);

  useEffect(() => {
    if (isWinning) {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.06, duration: 420, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 420, useNativeDriver: true })
        ])
      );
      loop.start();
      return () => loop.stop();
    }
    pulseAnim.setValue(1);
  }, [isWinning, pulseAnim]);

  const winBg = winner === 'X' ? theme.xTint : theme.oTint;
  const winBorder = winner === 'X' ? theme.xColor : theme.oColor;

  return (
    <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
      <TouchableOpacity
        activeOpacity={0.8}
        disabled={disabled || value !== null}
        onPress={onPress}
        accessibilityLabel={value ? `Cell marked ${value}` : 'Empty cell'}
        style={[
          styles.cell,
          {
            width: size,
            height: size,
            backgroundColor: isWinning ? winBg : theme.card,
            borderColor: isWinning ? winBorder : theme.border,
            borderWidth: isWinning ? 2.5 : 1.5
          }
        ]}
      >
        {value ? (
          <Animated.View style={{ transform: [{ scale: popAnim }], opacity: popAnim }}>
            <Text
              style={[
                styles.markText,
                { fontSize: size * 0.52, color: value === 'X' ? theme.xColor : theme.oColor }
              ]}
            >
              {value}
            </Text>
          </Animated.View>
        ) : null}
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function GameBoard({ board, gameResult, isAiThinking, onCellPress, theme }) {
  const { width } = useWindowDimensions();
  const maxBoardWidth = Math.min(width - 48, 380);
  const gap = 10;
  const padding = 12;
  const cellSize = Math.floor((maxBoardWidth - padding * 2 - gap * 2) / 3);
  const locked = gameResult.status !== 'ongoing' || isAiThinking;

  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <View
        style={[
          styles.boardWrap,
          {
            width: cellSize * 3 + gap * 2 + padding * 2,
            padding,
            gap,
            backgroundColor: theme.surfaceSoft,
            borderColor: theme.border
          }
        ]}
      >
        {board.map((val, idx) => {
          const isWinning =
            gameResult.status === 'win' &&
            Array.isArray(gameResult.line) &&
            gameResult.line.includes(idx);

          return (
            <BoardCell
              key={idx}
              value={val}
              isWinning={isWinning}
              winner={gameResult.winner}
              disabled={locked}
              onPress={() => onCellPress(idx)}
              size={cellSize}
              theme={theme}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 24, padding: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  boardWrap: { borderRadius: 20, borderWidth: 1, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  cell: { borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  markText: { fontWeight: '900', includeFontPadding: false }
});
