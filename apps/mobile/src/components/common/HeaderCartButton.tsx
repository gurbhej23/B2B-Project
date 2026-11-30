import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useCart } from '../../context/CartContext';
import { Icon } from './Icon';
import { colors } from '../../theme/colors';

interface HeaderCartButtonProps {
  tintColor?: string;
  style?: any;
}

export const HeaderCartButton: React.FC<HeaderCartButtonProps> = ({ tintColor, style }) => {
  const navigation = useNavigation<any>();
  const { itemCount } = useCart();

  const handlePress = () => {
    try {
      const state = navigation.getState();
      if (state?.routeNames?.includes('CartTab')) {
        navigation.navigate('CartTab');
      } else {
        navigation.navigate('Main', { screen: 'CartTab' });
      }
    } catch {
      navigation.navigate('CartTab');
    }
  };

  return (
    <TouchableOpacity
      style={[styles.btn, style]}
      onPress={handlePress}
      activeOpacity={0.75}
      accessibilityLabel={`View wholesale cart with ${itemCount} products`}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <Icon name="cart" size={20} color={tintColor || colors.textPrimary} strokeWidth={2} />
      {itemCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {itemCount > 99 ? '99+' : itemCount}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  btn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.primaryBg, // #FFF1E7
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.primaryBorder, // #FDE4D2
    position: 'relative',
    marginRight: 16,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: colors.primary, // #F47721
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: colors.white,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  badgeText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '800',
    textAlign: 'center',
  },
});
