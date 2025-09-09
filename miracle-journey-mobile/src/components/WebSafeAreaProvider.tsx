import React, { ReactNode } from 'react';
import { View } from 'react-native';

interface SafeAreaProviderProps {
  children: ReactNode;
}

// Simple web-compatible SafeAreaProvider replacement
export const SafeAreaProvider: React.FC<SafeAreaProviderProps> = ({ children }) => {
  return <View style={{ flex: 1 }}>{children}</View>;
};

export const SafeAreaView: React.FC<SafeAreaProviderProps> = ({ children }) => {
  return <View style={{ flex: 1 }}>{children}</View>;
};

export const useSafeAreaInsets = () => ({
  top: 0,
  bottom: 0,
  left: 0,
  right: 0,
});
