import React from 'react';
import { View, Platform } from 'react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';

export default function AdBanner() {
  if (Platform.OS === 'web') {
    return null;
  }

  console.log('[AdBanner] Rendering banner ad');

  return (
    <View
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
