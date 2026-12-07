import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

export default function Logo({ size = 56 }) {
  const radius = Math.round(size * 0.22);

  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: radius }]}>
      <Image
        source={require('../assets/logo.png')}
        style={[styles.image, { borderRadius: Math.max(4, radius - 2) }]}
        resizeMode="cover"
        accessibilityLabel="NAMM GAME logo"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    backgroundColor: '#F8F6F0',
    borderWidth: 2,
    borderColor: '#C6A15B',
    shadowColor: '#172B4D',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6
  },
  image: {
    width: '100%',
    height: '100%'
  }
});
