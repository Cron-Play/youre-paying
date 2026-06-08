import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Animated,
  Platform,
  useColorScheme,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDinnerColors } from '@/constants/dinnerColors';
import { AnimatedPressable } from '@/components/AnimatedPressable';
import { UtensilsCrossed, Trash2, Calendar, Trophy, Clock } from 'lucide-react-native';
import AdBanner from '@/components/AdBanner';

const STORAGE_KEY_HISTORY = 'dinner_history';

interface HistoryEntry {
  id: string;
  winner: string;
  date: string;
  amount?: number;
}

function getRelativeDate(isoDate: string): string {
  const now = new Date();
  const date = new Date(isoDate);
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function getMostFrequentPayer(history: HistoryEntry[]): { name: string; count: number } | null {
  if (history.length === 0) return null;
  const counts: Record<string, number> = {};
  for (const entry of history) {
    counts[entry.winner] = (counts[entry.winner] ?? 0) + 1;
  }
  let maxName = '';
  let maxCount = 0;
  for (const [name, count] of Object.entries(counts)) {
    if (count > maxCount) {
      maxCount = count;
      maxName = name;
    }
  }
  return { name: maxName, count: maxCount };
}

function SkeletonLine({ width, height = 14 }: { width: number | string; height?: number }) {
  const opacity = useRef(new Animated.Value(0.3)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.7, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [opacity]);
  return (
    <Animated.View
      style={{
        width,
        height,
        borderRadius: height / 2,
        backgroundColor: '#F5EDE0',
        opacity,
      }}
    />
  );
}

function StatCard({
  icon,
  label,
  value,
  colors,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  colors: ReturnType<typeof useDinnerColors>;
}) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.surface,
        borderRadius: 16,
        padding: 14,
        alignItems: 'center',
        gap: 6,
        borderWidth: 1,
        borderColor: colors.border,
        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
      }}
    >
      {icon}
      <Text
        style={{
          fontFamily: 'Nunito_800ExtraBold',
          fontSize: 18,
          color: colors.text,
          letterSpacing: -0.3,
        }}
        numberOfLines={1}
      >
        {value}
      </Text>
      <Text
        style={{
          fontFamily: 'Nunito_600SemiBold',
          fontSize: 11,
          color: colors.textTertiary,
          textAlign: 'center',
        }}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}

function HistoryCard({
  item,
  index,
  onDelete,
  colors,
}: {
  item: HistoryEntry;
  index: number;
  onDelete: (id: string) => void;
  colors: ReturnType<typeof useDinnerColors>;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(16)).current;
  const initials = getInitials(item.winner);
  const relativeDate = getRelativeDate(item.date);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 350,
        delay: index * 60,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 350,
        delay: index * 60,
        useNativeDriver: true,
      }),
    ]).start();
  }, [index, opacity, translateY]);

  const handleDelete = useCallback(() => {
    console.log('[HistoryScreen] Delete entry pressed, id:', item.id, 'winner:', item.winner);
    onDelete(item.id);
  }, [item.id, item.winner, onDelete]);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>
      <View
        style={{
          backgroundColor: colors.surface,
          borderRadius: 16,
          padding: 16,
          marginBottom: 10,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 14,
          borderWidth: 1,
          borderColor: colors.border,
          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
        }}
      >
        {/* Avatar */}
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: colors.primaryMuted,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text
            style={{
              fontFamily: 'Nunito_800ExtraBold',
              fontSize: 16,
              color: colors.primary,
            }}
          >
            {initials}
          </Text>
        </View>

        {/* Content */}
        <View style={{ flex: 1, gap: 3 }}>
          <Text
            style={{
              fontFamily: 'Nunito_800ExtraBold',
              fontSize: 17,
              color: colors.text,
              letterSpacing: -0.2,
            }}
            numberOfLines={1}
          >
            {item.winner}
          </Text>
          <Text
            style={{
              fontFamily: 'Nunito_600SemiBold',
              fontSize: 13,
              color: colors.textTertiary,
            }}
          >
            Paid for dinner
          </Text>
          <Text
            style={{
              fontFamily: 'Nunito_400Regular',
              fontSize: 12,
              color: colors.textTertiary,
            }}
          >
            {relativeDate}
          </Text>
        </View>

        {/* Delete button */}
        <AnimatedPressable
          onPress={handleDelete}
          scaleValue={0.88}
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            backgroundColor: 'rgba(239,68,68,0.10)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          accessibilityLabel={`Delete entry for ${item.winner}`}
        >
          <Trash2 size={16} color={colors.danger} strokeWidth={2} />
        </AnimatedPressable>
      </View>
    </Animated.View>
  );
}

export default function HistoryScreen() {
  const COLORS = useDinnerColors();
  const router = useRouter();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [bannerHeight, setBannerHeight] = useState(0);
  const isAndroid = Platform.OS === 'android';
  const listPaddingBottom = isAndroid ? 110 + bannerHeight + 16 : 120;

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    console.log('[HistoryScreen] Loading history from AsyncStorage');
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY_HISTORY);
      if (stored) {
        const parsed = JSON.parse(stored) as HistoryEntry[];
        setHistory(parsed);
        console.log('[HistoryScreen] Loaded history entries:', parsed.length);
      }
    } catch (e) {
      console.error('[HistoryScreen] Failed to load history:', e);
    } finally {
      setLoading(false);
    }
  };

  const deleteEntry = useCallback(async (id: string) => {
    const updated = history.filter(e => e.id !== id);
    setHistory(updated);
    try {
      await AsyncStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(updated));
      console.log('[HistoryScreen] Deleted entry, remaining:', updated.length);
    } catch (e) {
      console.error('[HistoryScreen] Failed to save after delete:', e);
    }
  }, [history]);

  const totalDinners = history.length;
  const mostFrequent = getMostFrequentPayer(history);
  const lastDinnerDate = history.length > 0 ? getRelativeDate(history[0].date) : '—';
  const mostFrequentDisplay = mostFrequent ? mostFrequent.name : '—';
  const mostFrequentCount = mostFrequent ? String(mostFrequent.count) : '';

  const handleGoToSpin = useCallback(() => {
    console.log('[HistoryScreen] Go to Spin tab pressed');
    router.push('/(tabs)/(home)');
  }, [router]);

  const renderItem = useCallback(
    ({ item, index }: { item: HistoryEntry; index: number }) => (
      <HistoryCard
        item={item}
        index={index}
        onDelete={deleteEntry}
        colors={COLORS}
      />
    ),
    [deleteEntry, COLORS]
  );

  const keyExtractor = useCallback((item: HistoryEntry) => item.id, []);

  const ListHeader = (
    <View>
      <Stack.Screen options={{ title: 'Payment History' }} />

      {/* Stats row */}
      {loading ? (
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}>
          <View style={{ flex: 1, height: 90, borderRadius: 16, overflow: 'hidden' }}>
            <SkeletonLine width="100%" height={90} />
          </View>
          <View style={{ flex: 1, height: 90, borderRadius: 16, overflow: 'hidden' }}>
            <SkeletonLine width="100%" height={90} />
          </View>
          <View style={{ flex: 1, height: 90, borderRadius: 16, overflow: 'hidden' }}>
            <SkeletonLine width="100%" height={90} />
          </View>
        </View>
      ) : (
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}>
          <StatCard
            icon={<Trophy size={20} color={COLORS.primary} strokeWidth={2} />}
            label="Total dinners"
            value={String(totalDinners)}
            colors={COLORS}
          />
          <StatCard
            icon={<Clock size={20} color={COLORS.primary} strokeWidth={2} />}
            label="Last dinner"
            value={lastDinnerDate}
            colors={COLORS}
          />
          <StatCard
            icon={<UtensilsCrossed size={20} color={COLORS.primary} strokeWidth={2} />}
            label={mostFrequentCount ? `Paid ${mostFrequentCount}x` : 'Top payer'}
            value={mostFrequentDisplay}
            colors={COLORS}
          />
        </View>
      )}

      {!loading && history.length > 0 && (
        <Text
          style={{
            fontFamily: 'Nunito_800ExtraBold',
            fontSize: 18,
            color: COLORS.text,
            marginBottom: 12,
            letterSpacing: -0.2,
          }}
        >
          All dinners
        </Text>
      )}
    </View>
  );

  const ListEmpty = loading ? null : (
    <View
      style={{
        alignItems: 'center',
        paddingTop: 48,
        paddingHorizontal: 32,
      }}
    >
      <View
        style={{
          width: 80,
          height: 80,
          borderRadius: 24,
          backgroundColor: COLORS.primaryMuted,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 20,
        }}
      >
        <UtensilsCrossed size={36} color={COLORS.primary} strokeWidth={1.5} />
      </View>
      <Text
        style={{
          fontFamily: 'Nunito_800ExtraBold',
          fontSize: 20,
          color: COLORS.text,
          marginBottom: 8,
          letterSpacing: -0.3,
        }}
      >
        No dinners yet
      </Text>
      <Text
        style={{
          fontFamily: 'Nunito_400Regular',
          fontSize: 15,
          color: COLORS.textSecondary,
          textAlign: 'center',
          lineHeight: 22,
          marginBottom: 28,
          maxWidth: 260,
        }}
      >
        Spin the wheel to decide who pays, then mark it as paid to track history here.
      </Text>
      <AnimatedPressable
        onPress={handleGoToSpin}
        style={{
          backgroundColor: COLORS.primary,
          paddingHorizontal: 28,
          paddingVertical: 14,
          borderRadius: 16,
          boxShadow: '0 4px 16px rgba(249,115,22,0.30)',
        }}
      >
        <Text
          style={{
            fontFamily: 'Nunito_700Bold',
            fontSize: 16,
            color: '#FFFFFF',
          }}
        >
          Spin the wheel
        </Text>
      </AnimatedPressable>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Stack.Screen
        options={{
          title: 'Payment History',
          headerTransparent: true,
          headerShadowVisible: false,
          headerLargeTitleShadowVisible: false,
          headerLargeStyle: { backgroundColor: 'transparent' },
          headerBlurEffect: 'none',
          headerLargeTitle: true,
          headerBackButtonDisplayMode: 'minimal',
          headerTintColor: COLORS.primary,
          headerLargeTitleStyle: {
            fontFamily: 'Nunito_800ExtraBold',
            color: COLORS.text,
          },
          headerTitleStyle: {
            fontFamily: 'Nunito_700Bold',
            color: COLORS.text,
          },
        }}
      />
      <FlatList
        data={history}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: listPaddingBottom,
        }}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={ListEmpty}
        showsVerticalScrollIndicator={false}
      />
      {isAndroid && (
        <View
          style={{
            position: 'absolute',
            bottom: 100,
            left: 0,
            right: 0,
            backgroundColor: COLORS.background,
            alignItems: 'center',
          }}
          pointerEvents="box-none"
        >
          <AdBanner onSizeChange={setBannerHeight} />
        </View>
      )}
    </View>
  );
}
