import React from 'react';
import { NativeStackHeaderProps } from '@react-navigation/native-stack';
import { CommonHeader } from './CommonHeader';

export const CustomStackHeader: React.FC<NativeStackHeaderProps> = ({
  navigation,
  options,
  back,
  route,
}) => {
  const rawTitle = options.title || route.name;
  const title = rawTitle.toUpperCase();

  const subtitle =
    route.name === 'ProductDetails'
      ? 'Commercial Specifications'
      : route.name === 'Checkout'
        ? 'Order & Tax Invoicing'
        : route.name === 'OrderDetails'
          ? 'Consignment Details'
          : undefined;

  const showCart = route.name === 'ProductDetails';

  return (
    <CommonHeader
      title={title}
      subtitle={subtitle}
      showBack={!!back}
      onBack={() => navigation.goBack()}
      showCart={showCart}
    />
  );
};
