import React from 'react';
import { Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../types/navigation';
import { HomeScreen } from '../screens/home/HomeScreen';
import { CatalogueScreen } from '../screens/catalogue/CatalogueScreen';
import { CartScreen } from '../screens/cart/CartScreen';
import { OrdersListScreen } from '../screens/orders/OrdersListScreen';
import { AccountScreen } from '../screens/account/AccountScreen';
import { useCart } from '../context/CartContext';
import { colors } from '../theme/colors';
import { Icon } from '../components/common/Icon';
import { CommonHeader } from '../components/common/CommonHeader';

const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_HEADER_CONFIG: Record<
  string,
  { title: string; subtitle: string; showCart: boolean }
> = {
  HomeTab: {
    title: 'NECESSITY INDIA',
    subtitle: 'Wholesale B2B Marketplace',
    showCart: true,
  },
  CatalogueTab: {
    title: 'WHOLESALE CATALOGUE',
    subtitle: 'Commercial B2B Inventory',
    showCart: true,
  },
  CartTab: {
    title: 'WHOLESALE CART',
    subtitle: 'Commercial Order Review',
    showCart: false,
  },
  OrdersTab: {
    title: 'WHOLESALE ORDERS',
    subtitle: 'Commercial Order History',
    showCart: true,
  },
  AccountTab: {
    title: 'CUSTOMER ACCOUNT',
    subtitle: 'Verified Wholesale Profile',
    showCart: false,
  },
};

export const MainTabNavigator: React.FC = () => {
  const { itemCount } = useCart();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        header: () => {
          const config = TAB_HEADER_CONFIG[route.name] || {
            title: 'NECESSITY INDIA',
            subtitle: 'Wholesale B2B Marketplace',
            showCart: true,
          };
          return (
            <CommonHeader
              title={config.title}
              subtitle={config.subtitle}
              showCart={config.showCart}
            />
          );
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: Platform.OS === 'android' ? 62 : 64,
          paddingBottom: Platform.OS === 'android' ? 8 : 10,
          paddingTop: 8,
          elevation: 4,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.04,
          shadowRadius: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
        },
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          headerShown: false, // HomeScreen renders its own branded premium B2B header
          tabBarLabel: 'Home',
          tabBarIcon: ({ color }) => (
            <Icon name="home" size={20} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tab.Screen
        name="CatalogueTab"
        component={CatalogueScreen}
        options={{
          tabBarLabel: 'Catalogue',
          tabBarIcon: ({ color }) => (
            <Icon name="catalogue" size={20} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tab.Screen
        name="CartTab"
        component={CartScreen}
        options={{
          tabBarLabel: 'Cart',
          tabBarBadge: itemCount > 0 ? itemCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: colors.primary,
            color: colors.white,
            fontSize: 10,
            fontWeight: '700',
            minWidth: 18,
            height: 18,
            borderRadius: 9,
            lineHeight: 18,
          },
          tabBarIcon: ({ color }) => (
            <Icon name="cart" size={20} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tab.Screen
        name="OrdersTab"
        component={OrdersListScreen}
        options={{
          tabBarLabel: 'Orders',
          tabBarIcon: ({ color }) => (
            <Icon name="orders" size={20} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tab.Screen
        name="AccountTab"
        component={AccountScreen}
        options={{
          tabBarLabel: 'Account',
          tabBarIcon: ({ color }) => (
            <Icon name="account" size={20} color={color} strokeWidth={2} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};
