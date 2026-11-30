import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useCart } from '../../context/CartContext';
import { Icon } from './Icon';
import { colors } from '../../theme/colors';

export interface CommonHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  showCart?: boolean;
}

export const CommonHeader: React.FC<CommonHeaderProps> = ({
  title,
  subtitle,
  showBack = false,
  onBack,
  showCart = true,
}) => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { itemCount } = useCart();

  const handleCartPress = () => {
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

  const handleBackPress = () => {
    if (onBack) {
      onBack();
    } else {
      navigation.goBack();
    }
  };

  return (
    <View style={[styles.headerContainer, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      <View style={styles.topHeader}>
        <View style={styles.brandRow}>
          {showBack && (
            <TouchableOpacity
              onPress={handleBackPress}
              style={styles.backBtn}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              accessibilityLabel="Back"
            >
              <Icon name="arrow-left" size={24} color={colors.textPrimary} strokeWidth={2.4} />
            </TouchableOpacity>
          )}

          <Image
            source={require('../../assets/img.png')}
            style={styles.headerLogo}
            resizeMode="cover"
          />

          <View style={styles.brandTextGroup}>
            <Text
              style={styles.brandName}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
            >
              {title}
            </Text>
            {subtitle ? (
              <Text
                style={styles.brandSub}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.85}
              >
                {subtitle}
              </Text>
            ) : null}
          </View>
        </View>

        {showCart && (
          <TouchableOpacity
            style={styles.cartHeaderBtn}
            onPress={handleCartPress}
            activeOpacity={0.75}
            accessibilityLabel={`View wholesale cart with ${itemCount} products`}
          >
            <Icon name="cart" size={20} color={colors.textPrimary} strokeWidth={2} />
            {itemCount > 0 && (
              <View style={styles.cartBadgeCount}>
                <Text style={styles.cartBadgeText}>
                  {itemCount > 99 ? '99+' : itemCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: colors.white,
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  backBtn: {
    paddingVertical: 6,
    paddingRight: 6,
    paddingLeft: 0,
    marginRight: 4,
  },
  headerLogo: {
    width: 78,
    height: 46,
    marginRight: 8,
  },
  brandTextGroup: {
    flex: 1,
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 13.5,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: 0.2,
  },
  brandSub: {
    fontSize: 9,
    color: colors.textSecondary,
    fontWeight: '500',
    marginTop: 1,
  },
  cartHeaderBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    position: 'relative',
  },
  cartBadgeCount: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: colors.primary,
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
  cartBadgeText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '800',
    textAlign: 'center',
  },
});
