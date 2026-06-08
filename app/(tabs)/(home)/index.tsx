import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Animated,
  Easing,
  Platform,
  LayoutAnimation,
  KeyboardAvoidingView,
} from 'react-native';
import { Stack } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDinnerColors } from '@/constants/dinnerColors';
import { AnimatedPressable } from '@/components/AnimatedPressable';
import SpinWheel from '@/components/SpinWheel';
import { Plus, X, RotateCcw, CheckCircle } from 'lucide-react-native';
import AdBanner from '@/components/AdBanner';

const STORAGE_KEY_PEOPLE = 'dinner_people';
const STORAGE_KEY_HISTORY = 'dinner_history';

interface HistoryEntry {
  id: string;
  winner: string;
  date: string;
  amount?: number;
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

export default function SpinScreen() {
  const COLORS = useDinnerColors();
  const [people, setPeople] = useState<string[]>([]);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [loading, setLoading] = useState(true);
  const [addError, setAddError] = useState('');
  const [bannerHeight, setBannerHeight] = useState(0);
  const isAndroid = Platform.OS === 'android';
  const scrollPaddingBottom = isAndroid ? 110 + bannerHeight + 16 : 120;
  const rotation = useRef(new Animated.Value(0)).current;
  const currentRotation = useRef(0);
  const winnerScale = useRef(new Animated.Value(0)).current;
  const winnerOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadPeople();
  }, []);

  const loadPeople = async () => {
    console.log('[SpinScreen] Loading people from AsyncStorage');
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY_PEOPLE);
      if (stored) {
        const parsed = JSON.parse(stored) as string[];
        setPeople(parsed);
        console.log('[SpinScreen] Loaded people:', parsed);
      }
    } catch (e) {
      console.error('[SpinScreen] Failed to load people:', e);
    } finally {
      setLoading(false);
    }
  };

  const savePeople = async (updated: string[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY_PEOPLE, JSON.stringify(updated));
      console.log('[SpinScreen] Saved people:', updated);
    } catch (e) {
      console.error('[SpinScreen] Failed to save people:', e);
    }
  };

  const addPerson = useCallback(() => {
    const trimmed = newName.trim();
    console.log('[SpinScreen] Add person button pressed, name:', trimmed);
    if (!trimmed) {
      setAddError('Please enter a name');
      return;
    }
    if (people.some(p => p.toLowerCase() === trimmed.toLowerCase())) {
      setAddError('This person is already added');
      return;
    }
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const updated = [...people, trimmed];
    setPeople(updated);
    savePeople(updated);
    setNewName('');
    setAddError('');
  }, [newName, people]);

  const removePerson = useCallback((name: string) => {
    console.log('[SpinScreen] Remove person pressed:', name);
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const updated = people.filter(p => p !== name);
    setPeople(updated);
    savePeople(updated);
    if (winner === name) setWinner(null);
  }, [people, winner]);

  const spin = useCallback(() => {
    if (spinning || people.length < 2) return;
    console.log('[SpinScreen] Spin button pressed, people:', people);

    if (Platform.OS === 'ios') {
      import('expo-haptics').then(Haptics => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      });
    }

    setSpinning(true);
    setWinner(null);
    winnerScale.setValue(0);
    winnerOpacity.setValue(0);

    const extraRotations = 5 + Math.floor(Math.random() * 3);
    const winnerIndex = Math.floor(Math.random() * people.length);
    const segmentAngle = 360 / people.length;
    const targetAngle = 360 - (winnerIndex * segmentAngle + segmentAngle / 2);
    const totalRotation = extraRotations * 360 + targetAngle;
    const newRotationValue = currentRotation.current + totalRotation;

    rotation.setValue(currentRotation.current / 360);

    Animated.timing(rotation, {
      toValue: newRotationValue / 360,
      duration: 3000,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      currentRotation.current = newRotationValue % 360;
      const selectedWinner = people[winnerIndex];
      setWinner(selectedWinner);
      setSpinning(false);
      console.log('[SpinScreen] Spin complete, winner:', selectedWinner);

      if (Platform.OS === 'ios') {
        import('expo-haptics').then(Haptics => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        });
      }

      Animated.parallel([
        Animated.spring(winnerScale, {
          toValue: 1,
          useNativeDriver: true,
          speed: 12,
          bounciness: 10,
        }),
        Animated.timing(winnerOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    });
  }, [spinning, people, rotation, winnerScale, winnerOpacity]);

  const markAsPaid = useCallback(async () => {
    if (!winner) return;
    console.log('[SpinScreen] Mark as paid pressed, winner:', winner);
    const entry: HistoryEntry = {
      id: Date.now().toString(),
      winner,
      date: new Date().toISOString(),
    };
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY_HISTORY);
      const history: HistoryEntry[] = stored ? (JSON.parse(stored) as HistoryEntry[]) : [];
      const updated = [entry, ...history];
      await AsyncStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(updated));
      console.log('[SpinScreen] Saved to history:', entry);
    } catch (e) {
      console.error('[SpinScreen] Failed to save history:', e);
    }
    setWinner(null);
    winnerScale.setValue(0);
    winnerOpacity.setValue(0);
  }, [winner, winnerScale, winnerOpacity]);

  const spinButtonDisabled = spinning || people.length < 2;
  const spinButtonOpacity = spinButtonDisabled ? 0.5 : 1;
  const spinButtonLabel = spinning ? 'Spinning…' : 'Spin the wheel!';

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: COLORS.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Stack.Screen options={{ title: 'Who Pays?' }} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: scrollPaddingBottom, paddingHorizontal: 20 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Subtitle */}
        <Text
          style={{
            fontFamily: 'Nunito_600SemiBold',
            fontSize: 15,
            color: COLORS.textSecondary,
            marginBottom: 28,
            marginTop: 4,
          }}
        >
          Spin to settle the bill
        </Text>

        {/* Wheel Section */}
        <View style={{ alignItems: 'center', marginBottom: 24 }}>
          <SpinWheel people={people} rotation={rotation} colors={COLORS} />

          {/* Spin Button */}
          <View style={{ marginTop: 24, opacity: spinButtonOpacity }}>
            <AnimatedPressable
              onPress={spin}
              disabled={spinButtonDisabled}
              style={{
                backgroundColor: COLORS.primary,
                paddingHorizontal: 40,
                paddingVertical: 16,
                borderRadius: 28,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                boxShadow: '0 4px 16px rgba(249,115,22,0.35)',
              }}
            >
              <RotateCcw size={20} color="#FFFFFF" strokeWidth={2.5} />
              <Text
                style={{
                  fontFamily: 'Nunito_800ExtraBold',
                  fontSize: 17,
                  color: '#FFFFFF',
                  letterSpacing: 0.2,
                }}
              >
                {spinButtonLabel}
              </Text>
            </AnimatedPressable>
          </View>
        </View>

        {/* Winner Banner */}
        {winner !== null && (
          <Animated.View
            style={{
              opacity: winnerOpacity,
              transform: [{ scale: winnerScale }],
              backgroundColor: COLORS.surface,
              borderRadius: 20,
              padding: 24,
              marginBottom: 24,
              alignItems: 'center',
              borderWidth: 1.5,
              borderColor: COLORS.accent,
              boxShadow: '0 4px 20px rgba(34,197,94,0.15)',
            }}
          >
            <Text style={{ fontSize: 40, marginBottom: 8 }}>🎉</Text>
            <Text
              style={{
                fontFamily: 'Nunito_600SemiBold',
                fontSize: 14,
                color: COLORS.textSecondary,
                marginBottom: 4,
              }}
            >
              Tonight's payer is
            </Text>
            <Text
              style={{
                fontFamily: 'Nunito_800ExtraBold',
                fontSize: 32,
                color: COLORS.text,
                marginBottom: 20,
                letterSpacing: -0.5,
              }}
            >
              {winner}
            </Text>
            <AnimatedPressable
              onPress={markAsPaid}
              style={{
                backgroundColor: COLORS.accent,
                paddingHorizontal: 32,
                paddingVertical: 14,
                borderRadius: 16,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                boxShadow: '0 3px 12px rgba(34,197,94,0.30)',
              }}
            >
              <CheckCircle size={18} color="#FFFFFF" strokeWidth={2.5} />
              <Text
                style={{
                  fontFamily: 'Nunito_700Bold',
                  fontSize: 16,
                  color: '#FFFFFF',
                }}
              >
                Mark as paid
              </Text>
            </AnimatedPressable>
          </Animated.View>
        )}

        {/* People Section */}
        <View
          style={{
            backgroundColor: COLORS.surface,
            borderRadius: 20,
            padding: 20,
            borderWidth: 1,
            borderColor: COLORS.border,
            boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
          }}
        >
          <Text
            style={{
              fontFamily: 'Nunito_800ExtraBold',
              fontSize: 18,
              color: COLORS.text,
              marginBottom: 16,
              letterSpacing: -0.2,
            }}
          >
            Who's at dinner?
          </Text>

          {/* Loading skeleton */}
          {loading && (
            <View style={{ gap: 8, marginBottom: 16 }}>
              <SkeletonLine width="60%" height={32} />
              <SkeletonLine width="45%" height={32} />
            </View>
          )}

          {/* Name chips */}
          {!loading && people.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 16 }}
              contentContainerStyle={{ gap: 8, paddingRight: 4 }}
            >
              {people.map((person) => (
                <View
                  key={person}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: COLORS.primaryMuted,
                    borderRadius: 20,
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                    gap: 6,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: 'Nunito_600SemiBold',
                      fontSize: 14,
                      color: COLORS.primary,
                    }}
                  >
                    {person}
                  </Text>
                  <AnimatedPressable
                    onPress={() => removePerson(person)}
                    scaleValue={0.85}
                    accessibilityLabel={`Remove ${person}`}
                  >
                    <X size={14} color={COLORS.primary} strokeWidth={2.5} />
                  </AnimatedPressable>
                </View>
              ))}
            </ScrollView>
          )}

          {!loading && people.length === 0 && (
            <Text
              style={{
                fontFamily: 'Nunito_400Regular',
                fontSize: 14,
                color: COLORS.textTertiary,
                marginBottom: 16,
              }}
            >
              No one added yet — add some names below!
            </Text>
          )}

          {/* Add person input */}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <TextInput
                value={newName}
                onChangeText={(t) => {
                  setNewName(t);
                  if (addError) setAddError('');
                }}
                placeholder="Enter a name…"
                placeholderTextColor={COLORS.textTertiary}
                returnKeyType="done"
                onSubmitEditing={addPerson}
                style={{
                  backgroundColor: COLORS.surfaceSecondary,
                  borderRadius: 14,
                  paddingHorizontal: 16,
                  paddingVertical: 13,
                  fontFamily: 'Nunito_600SemiBold',
                  fontSize: 15,
                  color: COLORS.text,
                  borderWidth: 1.5,
                  borderColor: addError ? COLORS.danger : 'transparent',
                }}
              />
              {addError ? (
                <Text
                  style={{
                    fontFamily: 'Nunito_600SemiBold',
                    fontSize: 12,
                    color: COLORS.danger,
                    marginTop: 4,
                    marginLeft: 4,
                  }}
                >
                  {addError}
                </Text>
              ) : null}
            </View>
            <AnimatedPressable
              onPress={addPerson}
              style={{
                backgroundColor: COLORS.primary,
                borderRadius: 14,
                width: 50,
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(249,115,22,0.30)',
              }}
              accessibilityLabel="Add person"
            >
              <Plus size={22} color="#FFFFFF" strokeWidth={2.5} />
            </AnimatedPressable>
          </View>
        </View>
      </ScrollView>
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
    </KeyboardAvoidingView>
  );
}
