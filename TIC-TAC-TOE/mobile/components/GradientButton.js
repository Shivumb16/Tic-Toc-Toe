import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function GradientButton({
  title,
  onPress,
  colors = ['#172B4D', '#1D3052'],
  textColor = '#FFFFFF',
  icon = null,
  style = null
}) {
  return (
    <TouchableOpacity activeOpacity={0.86} onPress={onPress} style={[styles.wrapper, style]}>
      <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.gradient}>
        {icon ? <Ionicons name={icon} size={19} color={textColor} /> : null}
        <Text style={[styles.text, { color: textColor }]}>{title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#172B4D',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 4
  },
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 18
  },
  text: {
    fontSize: 15,
    fontWeight: '700'
  }
});
