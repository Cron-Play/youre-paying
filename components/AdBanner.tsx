import React from 'react';
import { View, Platform, LayoutChangeEvent } from 'react-native';

interface AdBannerProps {
  onSizeChange?: (height: number) => void;
}

export default function AdBanner({ onSizeChange }: AdBannerProps) {
  if (Platform.OS === 'web') return null;

  // Runtime require — NOT a static import — so Metro never pulls the
  // native-only codegenNativeComponent into the web bundle.
  const { BannerAd, BannerAdSize } = require('react-native-google-mobile-ads');

  console.log('[AdBanner] Rendering banner ad');

  const handleLayout = (event: LayoutChangeEvent) => {
    const height = event.nativeEvent.layout.height;
    if (height > 0 && onSizeChange) {
      console.log('[AdBanner] Banner layout measured, height:', height);
      onSizeChange(height);
    }
  };

  return (
    <View
      onLayout={handleLayout}
      style={{
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.1)',
      }}
    >
      <BannerAd
        unitId="ca-app-pub-9075835145391390/1414711528"
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: true }}
        onAdLoaded={() => console.log('[AdBanner] Ad loaded successfully')}
        onAdFailedToLoad={(error: Error) => console.warn('[AdBanner] Ad failed to load:', error)}
      />
    </View>
  );
}
