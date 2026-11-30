import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';

interface HeaderTitleWithLogoProps {
  title?: string;
  children?: React.ReactNode;
  tintColor?: string;
}

export const HeaderTitleWithLogo: React.FC<HeaderTitleWithLogoProps> = ({
  title,
  children,
  tintColor,
}) => {
  const displayTitle = typeof children === 'string' ? children : (title || '');

  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/img.png')}
        style={styles.logo}
        resizeMode="cover"
      />
      <Text
        style={[styles.title, tintColor ? { color: tintColor } : null]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.85}
      >
        {displayTitle}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  logo: {
    width: 78,
    height: 46,
    marginRight: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 0.2,
    flexShrink: 1,
  },
});
