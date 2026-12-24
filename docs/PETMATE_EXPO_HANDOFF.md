# PetMate — React Native (Expo) Design Handoff

This guide exports the final redesigned **PetMate** mobile screens, **all SVG breed portraits**, and **all bottom-sheet modals** into ready-to-use **React Native (Expo)** JavaScript code, matching the exact colors, typography, spacing, and interactions from the preview:

- **Discover** (no map, fixed top controls, 50/50 split with scrollable pet list and visible scrollbar, pet switcher, `FilterSheet`, `PetDetailSheet`)
- **My Pets** (compact cards, inline status selector dropdown for Available / Resting / Matched / Paused, vet doc status, `PetFormSheet` with minimum breeding-age gate)
- **Requests** (Inbox / Sent segmented control, paired circular pet portraits, phone privacy notice, accept/decline/unlock contact flows)
- **Profile** (owner identity card, 3-column trust summary, OTP & health verification rows, notification switch, `EditProfileModal`)
- **PetPortrait** (all 8 `react-native-svg` breed illustrations + fallback: `bulldog`, `labrador`, `golden_retriever`, `beagle`, `german_shepherd`, `pug`, `persian_cat`, `siamese_cat`)

---

## 1. Install Dependencies

Run inside your Expo project root:

```bash
npx expo install react-native-svg react-native-safe-area-context react-native-screens expo-font expo-clipboard @react-native-community/slider
npm install lucide-react-native @react-navigation/native @react-navigation/bottom-tabs @expo-google-fonts/fraunces @expo-google-fonts/plus-jakarta-sans
```

> If you also want native file picking for health certificates in `PetFormSheet`, run:
> `npx expo install expo-document-picker`
> And for a native date picker instead of the `YYYY-MM-DD` text field in `PetDetailSheet` / `PetFormSheet`:
> `npx expo install @react-native-community/datetimepicker`

---

## 2. Design Tokens — `theme/tokens.js`

```js
import { Platform } from 'react-native';

export const COLORS = {
  // Canvas & Surfaces
  canvas: '#FAF7F2',
  surface: '#FFFFFF',
  surfaceMuted: '#F1ECE3',
  surfaceWarm: '#EFE9DD',
  surfaceDecline: '#F4EFE6',
  backdrop: 'rgba(0, 0, 0, 0.45)',

  // Text
  ink: '#1C1917',
  inkBody: '#292524',
  inkSecondary: '#44403C',
  inkMuted: '#6B655E',
  inkSubtle: '#8C857D',

  // Hairline Borders
  hairline: 'rgba(28, 25, 23, 0.06)',
  hairlineSoft: 'rgba(28, 25, 23, 0.05)',
  hairlineStrong: '#DED6C8',
  dividerDot: '#C7BFA9',

  // Brand & Semantic Accents
  forest: '#1F4E3D',
  forestDark: '#173B2E',
  forestTint: 'rgba(31, 78, 61, 0.10)',
  amber: '#B45309',
  amberBg: '#FFFBEB',
  amberBorder: '#FDE68A',
  amberText: '#92400E',
  rust: '#9A3412',
  violetBg: '#EDE9F2',
  violetText: '#4C1D95',
  pausedBg: '#F4F1EC',
  pausedText: '#78716C',
  switchOff: '#D6CFC3',
  white: '#FFFFFF',
};

export const FONTS = {
  display: 'Fraunces_600SemiBold',
  displayBold: 'Fraunces_700Bold',
  sans: 'PlusJakartaSans_400Regular',
  sansMedium: 'PlusJakartaSans_500Medium',
  sansSemi: 'PlusJakartaSans_600SemiBold',
  sansBold: 'PlusJakartaSans_700Bold',
};

export const RADII = {
  sm: 10,
  md: 12,
  lg: 16,
  xl: 20,
  sheet: 24,
  pill: 999,
};

export const CARD_SHADOW = Platform.select({
  ios: {
    shadowColor: '#1C1917',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  android: {
    elevation: 2,
  },
});

export const TAB_BAR_HEIGHT = 64;
export const TOP_BAR_HEIGHT = 56;
```

---

## 3. Navigation Shell — `App.js`

```jsx
import React, { useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import {
  Fraunces_600SemiBold,
  Fraunces_700Bold,
} from '@expo-google-fonts/fraunces';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { Compass, PawPrint, Mail, User } from 'lucide-react-native';
import { COLORS, FONTS, TOP_BAR_HEIGHT, TAB_BAR_HEIGHT } from './theme/tokens';

import DiscoverScreen from './screens/DiscoverScreen';
import MyPetsScreen from './screens/MyPetsScreen';
import RequestsScreen from './screens/RequestsScreen';
import ProfileScreen from './screens/ProfileScreen';

const Tab = createBottomTabNavigator();

function TopAppBar({ navigation, userName = 'Vishal', initials = 'VJ' }) {
  return (
    <View style={styles.topBar}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => navigation.navigate('Discover')}
      >
        <Text style={styles.wordmark}>
          PetMate<Text style={{ color: COLORS.forest }}>.</Text>
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        activeOpacity={0.7}
        style={styles.userChip}
        onPress={() => navigation.navigate('Profile')}
      >
        <View style={styles.userAvatar}>
          <Text style={styles.userAvatarText}>{initials}</Text>
        </View>
        <Text style={styles.userName}>{userName}</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function App() {
  const [newRequestsCount] = useState(1);
  const [fontsLoaded] = useFonts({
    Fraunces_600SemiBold,
    Fraunces_700Bold,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={COLORS.forest} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <NavigationContainer>
          <Tab.Navigator
            screenOptions={({ route, navigation }) => ({
              header: () => <TopAppBar navigation={navigation} />,
              tabBarActiveTintColor: COLORS.forest,
              tabBarInactiveTintColor: COLORS.inkSubtle,
              tabBarStyle: styles.tabBar,
              tabBarLabelStyle: styles.tabLabel,
              tabBarIcon: ({ color, focused }) => {
                const size = 18;
                const Icon =
                  route.name === 'Discover'
                    ? Compass
                    : route.name === 'My pets'
                    ? PawPrint
                    : route.name === 'Requests'
                    ? Mail
                    : User;

                return (
                  <View
                    style={[
                      styles.tabIconWrap,
                      focused && styles.tabIconWrapActive,
                    ]}
                  >
                    <Icon color={color} size={size} strokeWidth={2} />
                    {route.name === 'Requests' && newRequestsCount > 0 && (
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>{newRequestsCount}</Text>
                      </View>
                    )}
                  </View>
                );
              },
            })}
          >
            <Tab.Screen name="Discover" component={DiscoverScreen} />
            <Tab.Screen name="My pets" component={MyPetsScreen} />
            <Tab.Screen name="Requests" component={RequestsScreen} />
            <Tab.Screen name="Profile" component={ProfileScreen} />
          </Tab.Navigator>
        </NavigationContainer>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.canvas },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.canvas,
  },
  topBar: {
    height: TOP_BAR_HEIGHT,
    paddingHorizontal: 16,
    backgroundColor: COLORS.canvas,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.hairline,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  wordmark: {
    fontFamily: FONTS.displayBold,
    fontSize: 23,
    letterSpacing: -0.6,
    color: COLORS.ink,
  },
  userChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
    paddingLeft: 6,
    paddingRight: 10,
    borderRadius: 999,
  },
  userAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userAvatarText: {
    fontFamily: FONTS.sansSemi,
    fontSize: 11,
    color: COLORS.white,
  },
  userName: {
    fontFamily: FONTS.sansSemi,
    fontSize: 12,
    color: COLORS.ink,
  },
  tabBar: {
    height: TAB_BAR_HEIGHT,
    paddingTop: 6,
    paddingBottom: 8,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
  },
  tabLabel: {
    fontFamily: FONTS.sansSemi,
    fontSize: 10.5,
  },
  tabIconWrap: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 999,
    position: 'relative',
  },
  tabIconWrapActive: {
    backgroundColor: COLORS.forestTint,
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: 4,
    minWidth: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: COLORS.forest,
    borderWidth: 2,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontFamily: FONTS.sansBold,
    fontSize: 9,
    color: COLORS.white,
  },
});
```

---

## 4. Vector Pet Portraits — `components/PetPortrait.jsx`

Includes all **8 breed SVG illustrations** from the preview (`bulldog`, `labrador`, `golden_retriever`, `beagle`, `german_shepherd`, `pug`, `persian_cat`, `siamese_cat`) plus the default fallback. Swap in real `Image` URLs from Cloudinary whenever `photoUrl` exists.

```jsx
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Polygon } from 'react-native-svg';
import { COLORS } from '../theme/tokens';

export default function PetPortrait({
  variant = 'labrador',
  accentTint = '#F2ECE1',
  size = 56,
  borderRadius = 16,
  accessibilityLabel,
}) {
  const renderSvg = () => {
    switch (variant) {
      case 'bulldog':
        return (
          <Svg viewBox="0 0 120 120" width="100%" height="100%">
            <Circle cx="60" cy="66" r="34" fill="#D9A87E" />
            <Ellipse cx="60" cy="76" rx="26" ry="18" fill="#F5E6D3" />
            <Path d="M28 46 C20 32, 34 26, 42 38" fill="#B57B50" />
            <Path d="M92 46 C100 32, 86 26, 78 38" fill="#B57B50" />
            <Path d="M44 50 Q60 44 76 50" stroke="#9C643C" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <Circle cx="46" cy="58" r="4" fill="#1C1917" />
            <Circle cx="74" cy="58" r="4" fill="#1C1917" />
            <Circle cx="47.3" cy="56.7" r="1.2" fill="#FFFFFF" />
            <Circle cx="75.3" cy="56.7" r="1.2" fill="#FFFFFF" />
            <Ellipse cx="60" cy="70" rx="8" ry="5.5" fill="#292524" />
            <Path d="M50 81 Q60 88 70 81" stroke="#57534E" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <Path d="M36 96 Q60 104 84 96" stroke="#1F4E3D" strokeWidth="7" fill="none" strokeLinecap="round" />
            <Circle cx="60" cy="102" r="3.5" fill="#D4AF37" />
          </Svg>
        );
      case 'labrador':
        return (
          <Svg viewBox="0 0 120 120" width="100%" height="100%">
            <Ellipse cx="29" cy="60" rx="11" ry="20" rotation="14" origin="29, 60" fill="#C69558" />
            <Ellipse cx="91" cy="60" rx="11" ry="20" rotation="-14" origin="91, 60" fill="#C69558" />
            <Circle cx="60" cy="60" r="31" fill="#E4B97B" />
            <Ellipse cx="60" cy="72" rx="16" ry="13" fill="#F3D9B1" />
            <Circle cx="47" cy="55" r="3.8" fill="#1C1917" />
            <Circle cx="73" cy="55" r="3.8" fill="#1C1917" />
            <Circle cx="48.2" cy="53.8" r="1.1" fill="#FFFFFF" />
            <Circle cx="74.2" cy="53.8" r="1.1" fill="#FFFFFF" />
            <Path d="M53 66 Q60 63 67 66 Q64 73 60 73 Q56 73 53 66 Z" fill="#292524" />
            <Path d="M52 78 Q60 84 68 78" stroke="#57534E" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <Path d="M38 94 Q60 101 82 94" stroke="#9A3412" strokeWidth="6" fill="none" strokeLinecap="round" />
          </Svg>
        );
      case 'golden_retriever':
        return (
          <Svg viewBox="0 0 120 120" width="100%" height="100%">
            <Ellipse cx="28" cy="62" rx="13" ry="22" rotation="16" origin="28, 62" fill="#C88B42" />
            <Ellipse cx="92" cy="62" rx="13" ry="22" rotation="-16" origin="92, 62" fill="#C88B42" />
            <Circle cx="60" cy="60" r="32" fill="#E3AA5D" />
            <Ellipse cx="60" cy="72" rx="17" ry="14" fill="#F6D5A1" />
            <Circle cx="47" cy="55" r="3.8" fill="#1C1917" />
            <Circle cx="73" cy="55" r="3.8" fill="#1C1917" />
            <Circle cx="48.2" cy="53.8" r="1.1" fill="#FFFFFF" />
            <Circle cx="74.2" cy="53.8" r="1.1" fill="#FFFFFF" />
            <Ellipse cx="60" cy="67" rx="7" ry="5" fill="#1C1917" />
            <Path d="M52 78 Q60 84 68 78" stroke="#57534E" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <Path d="M38 95 Q60 102 82 95" stroke="#1F4E3D" strokeWidth="6" fill="none" strokeLinecap="round" />
          </Svg>
        );
      case 'beagle':
        return (
          <Svg viewBox="0 0 120 120" width="100%" height="100%">
            <Ellipse cx="27" cy="64" rx="12" ry="24" rotation="12" origin="27, 64" fill="#7A4928" />
            <Ellipse cx="93" cy="64" rx="12" ry="24" rotation="-12" origin="93, 64" fill="#7A4928" />
            <Circle cx="60" cy="58" r="30" fill="#C98A55" />
            <Path d="M55 30 L65 30 L69 56 L77 68 C77 82, 43 82, 43 68 L51 56 Z" fill="#FAF7F2" />
            <Circle cx="47" cy="55" r="3.8" fill="#1C1917" />
            <Circle cx="73" cy="55" r="3.8" fill="#1C1917" />
            <Ellipse cx="60" cy="67" rx="6.5" ry="4.8" fill="#292524" />
            <Path d="M53 76 Q60 81 67 76" stroke="#57534E" strokeWidth="2" fill="none" strokeLinecap="round" />
            <Path d="M39 92 Q60 99 81 92" stroke="#1F4E3D" strokeWidth="6" fill="none" strokeLinecap="round" />
          </Svg>
        );
      case 'german_shepherd':
        return (
          <Svg viewBox="0 0 120 120" width="100%" height="100%">
            <Polygon points="34,54 27,20 50,38" fill="#292524" />
            <Polygon points="36,50 31,27 46,39" fill="#C98A4B" />
            <Polygon points="86,54 93,20 70,38" fill="#292524" />
            <Polygon points="84,50 89,27 74,39" fill="#C98A4B" />
            <Circle cx="60" cy="63" r="30" fill="#C98A4B" />
            <Path d="M40 54 Q60 44 80 54 L76 80 Q60 88 44 80 Z" fill="#3B332E" />
            <Circle cx="48" cy="58" r="3.6" fill="#FAF7F2" />
            <Circle cx="48" cy="58" r="2.2" fill="#1C1917" />
            <Circle cx="72" cy="58" r="3.6" fill="#FAF7F2" />
            <Circle cx="72" cy="58" r="2.2" fill="#1C1917" />
            <Ellipse cx="60" cy="70" rx="6.5" ry="4.5" fill="#1C1917" />
            <Path d="M39 96 Q60 102 81 96" stroke="#1F4E3D" strokeWidth="6" fill="none" strokeLinecap="round" />
          </Svg>
        );
      case 'pug':
        return (
          <Svg viewBox="0 0 120 120" width="100%" height="100%">
            <Polygon points="30,48 24,24 46,36" fill="#EAD7BD" />
            <Polygon points="90,48 96,24 74,36" fill="#EAD7BD" />
            <Circle cx="60" cy="64" r="30" fill="#EFE0CA" />
            <Ellipse cx="60" cy="72" rx="16" ry="12" fill="#44403C" />
            <Circle cx="45" cy="58" r="4.5" fill="#1C1917" />
            <Circle cx="75" cy="58" r="4.5" fill="#1C1917" />
            <Circle cx="46.4" cy="56.6" r="1.4" fill="#FFFFFF" />
            <Circle cx="76.4" cy="56.6" r="1.4" fill="#FFFFFF" />
            <Ellipse cx="60" cy="69" rx="5.5" ry="3.8" fill="#1C1917" />
            <Path d="M53 77 Q60 82 67 77" stroke="#E7E5E4" strokeWidth="2" fill="none" strokeLinecap="round" />
            <Path d="M39 95 Q60 101 81 95" stroke="#1F4E3D" strokeWidth="6" fill="none" strokeLinecap="round" />
          </Svg>
        );
      case 'persian_cat':
        return (
          <Svg viewBox="0 0 120 120" width="100%" height="100%">
            <Polygon points="30,52 32,26 52,38" fill="#D6D3D1" />
            <Polygon points="90,52 88,26 68,38" fill="#D6D3D1" />
            <Ellipse cx="60" cy="64" rx="34" ry="29" fill="#E7E5E4" />
            <Ellipse cx="60" cy="68" rx="22" ry="17" fill="#FAF7F2" />
            <Circle cx="46" cy="59" r="5" fill="#D97706" />
            <Circle cx="74" cy="59" r="5" fill="#D97706" />
            <Ellipse cx="46" cy="59" rx="1.8" ry="3.5" fill="#1C1917" />
            <Ellipse cx="74" cy="59" rx="1.8" ry="3.5" fill="#1C1917" />
            <Polygon points="56,67 64,67 60,71" fill="#E18D96" />
            <Path d="M24 64 L40 66 M24 72 L40 71 M96 64 L80 66 M96 72 L80 71" stroke="#A8A29E" strokeWidth="1.6" strokeLinecap="round" />
            <Path d="M40 94 Q60 100 80 94" stroke="#1F4E3D" strokeWidth="5.5" fill="none" strokeLinecap="round" />
          </Svg>
        );
      case 'siamese_cat':
        return (
          <Svg viewBox="0 0 120 120" width="100%" height="100%">
            <Polygon points="31,52 28,22 52,38" fill="#44403C" />
            <Polygon points="89,52 92,22 68,38" fill="#44403C" />
            <Ellipse cx="60" cy="64" rx="30" ry="27" fill="#EFE8DC" />
            <Ellipse cx="60" cy="68" rx="17" ry="14" fill="#57534E" />
            <Ellipse cx="48" cy="60" rx="4.8" ry="3.8" fill="#38BDF8" />
            <Ellipse cx="72" cy="60" rx="4.8" ry="3.8" fill="#38BDF8" />
            <Ellipse cx="48" cy="60" rx="1.6" ry="3.2" fill="#1C1917" />
            <Ellipse cx="72" cy="60" rx="1.6" ry="3.2" fill="#1C1917" />
            <Polygon points="57,68 63,68 60,72" fill="#292524" />
            <Path d="M26 66 L41 68 M26 73 L41 72 M94 66 L79 68 M94 73 L79 72" stroke="#A8A29E" strokeWidth="1.5" strokeLinecap="round" />
            <Path d="M40 93 Q60 99 80 93" stroke="#1F4E3D" strokeWidth="5.5" fill="none" strokeLinecap="round" />
          </Svg>
        );
      default:
        return (
          <Svg viewBox="0 0 120 120" width="100%" height="100%">
            <Circle cx="60" cy="62" r="30" fill="#D6C4B0" />
            <Circle cx="48" cy="57" r="3.8" fill="#1C1917" />
            <Circle cx="72" cy="57" r="3.8" fill="#1C1917" />
            <Ellipse cx="60" cy="68" rx="6" ry="4.5" fill="#292524" />
          </Svg>
        );
    }
  };

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel || `${variant} portrait`}
      style={[
        styles.wrap,
        { width: size, height: size, borderRadius, backgroundColor: accentTint },
      ]}
    >
      {renderSvg()}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
```

---

## 5. Discover Screen — `screens/DiscoverScreen.jsx`

Matches the latest design: **no map section**, fixed top half controls, and **50% scrollable pet list only** (`persistentScrollbar` + `showsVerticalScrollIndicator`). Connect `filteredPets` to `GET /pets/nearby?latitude=...&longitude=...&radius=...&myPetGender=...`.

```jsx
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  Check,
  ChevronDown,
  Heart,
  MapPin,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
} from 'lucide-react-native';
import PetPortrait from '../components/PetPortrait';
import { CARD_SHADOW, COLORS, FONTS, RADII } from '../theme/tokens';

const SAMPLE_USER_PETS = [
  { id: '1', petName: 'Tommy', species: 'dog', breed: 'Bulldog', gender: 'male', ageLabel: '2y 8m', illustration: 'bulldog', accentTint: '#F4EAE0' },
  { id: '2', petName: 'Kiwi', species: 'cat', breed: 'Persian', gender: 'female', ageLabel: '1y 9m', illustration: 'persian_cat', accentTint: '#EDE9F2' },
];

const SAMPLE_NEARBY = [
  { id: 'p1', petName: 'Daisy', species: 'dog', breed: 'English Bulldog', gender: 'female', ageLabel: '2y 6m', distanceKm: 2.4, vaccinated: true, verified: true, terms: 'Pick of litter', reg: 'KCI-482910', ownerName: 'Priya', rating: 4.9, illustration: 'bulldog', accentTint: '#F4EAE0' },
  { id: 'p2', petName: 'Maya', species: 'dog', breed: 'Labrador Retriever', gender: 'female', ageLabel: '2y 10m', distanceKm: 4.8, vaccinated: true, verified: true, terms: 'Negotiable', reg: 'KCI-509314', ownerName: 'Rohan', rating: 4.7, illustration: 'labrador', accentTint: '#EFE9DC' },
  { id: 'p3', petName: 'Nala', species: 'dog', breed: 'Golden Retriever', gender: 'female', ageLabel: '3y 1m', distanceKm: 15.9, vaccinated: true, verified: true, terms: '₹6,500', reg: 'KCI-392018', ownerName: 'Sneha', rating: 4.8, illustration: 'golden_retriever', accentTint: '#F5ECDD' },
];

export default function DiscoverScreen() {
  const [selectedUserPet, setSelectedUserPet] = useState(SAMPLE_USER_PETS[0]);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [radiusKm] = useState(25);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [vaccinatedOnly, setVaccinatedOnly] = useState(false);
  const [sameBreedOnly, setSameBreedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState(['p1']);

  const filteredPets = useMemo(() => {
    const q = query.trim().toLowerCase();
    const breedWord = selectedUserPet.breed.toLowerCase().split(' ')[0];
    return SAMPLE_NEARBY.filter((pet) => {
      if (pet.species !== selectedUserPet.species) return false;
      if (pet.gender === selectedUserPet.gender) return false;
      if (pet.distanceKm > radiusKm) return false;
      if (verifiedOnly && !pet.verified) return false;
      if (vaccinatedOnly && !pet.vaccinated) return false;
      if (sameBreedOnly && !pet.breed.toLowerCase().includes(breedWord)) return false;
      if (q && !`${pet.breed} ${pet.petName}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [selectedUserPet, query, radiusKm, verifiedOnly, vaccinatedOnly, sameBreedOnly]);

  const toggleSave = (id) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <View style={styles.screen}>
      {/* TOP HALF — Fixed controls */}
      <View style={styles.topHalf}>
        <View style={styles.topStack}>
          <View>
            <Text style={styles.title}>Discover</Text>
            <Text style={styles.subtitle}>
              Compatible {selectedUserPet.species === 'dog' ? 'dogs' : 'cats'} near Ichalkaranji, matched by species & opposite gender.
            </Text>
          </View>

          {/* Matching For Switcher */}
          <TouchableOpacity
            style={styles.switcher}
            activeOpacity={0.8}
            onPress={() => setSwitcherOpen(true)}
          >
            <View style={styles.switcherLeft}>
              <PetPortrait
                variant={selectedUserPet.illustration}
                accentTint={selectedUserPet.accentTint}
                size={36}
                borderRadius={18}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.switcherLabel}>Matching for</Text>
                <Text style={styles.switcherValue} numberOfLines={1}>
                  {selectedUserPet.petName} · {selectedUserPet.breed} (
                  {selectedUserPet.gender === 'male' ? 'Male' : 'Female'})
                </Text>
              </View>
            </View>
            <ChevronDown color={COLORS.inkMuted} size={18} />
          </TouchableOpacity>

          {/* Search & Filter Row */}
          <View style={styles.searchRow}>
            <View style={styles.searchBox}>
              <Search color={COLORS.inkSubtle} size={16} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search breed or area..."
                placeholderTextColor={COLORS.inkSubtle}
                style={styles.searchInput}
              />
            </View>
            <TouchableOpacity style={styles.filterBtn} activeOpacity={0.8}>
              <SlidersHorizontal color={COLORS.ink} size={16} />
            </TouchableOpacity>
          </View>

          {/* Quick Filters */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            <View style={[styles.chip, styles.chipRadius]}>
              <MapPin color={COLORS.forest} size={13} />
              <Text style={styles.chipRadiusText}>{radiusKm} km</Text>
            </View>

            {[
              { label: 'Verified', active: verifiedOnly, onPress: () => setVerifiedOnly(!verifiedOnly) },
              { label: 'Vaccinated', active: vaccinatedOnly, onPress: () => setVaccinatedOnly(!vaccinatedOnly) },
              { label: 'Same breed', active: sameBreedOnly, onPress: () => setSameBreedOnly(!sameBreedOnly) },
            ].map((chip) => (
              <TouchableOpacity
                key={chip.label}
                onPress={chip.onPress}
                style={[styles.chip, chip.active && styles.chipActive]}
              >
                <Text style={[styles.chipText, chip.active && styles.chipTextActive]}>
                  {chip.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.resultBar}>
          <Text style={styles.resultCount}>
            {filteredPets.length} compatible {filteredPets.length === 1 ? 'pet' : 'pets'}
          </Text>
          <Text style={styles.privacyHint}>~500 m privacy zone</Text>
        </View>
      </View>

      {/* BOTTOM HALF (50%) — Scrollable Pet List Only */}
      <View style={styles.bottomHalf}>
        <FlatList
          data={filteredPets}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator
          persistentScrollbar
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const isSaved = savedIds.includes(item.id);
            return (
              <View style={[styles.card, CARD_SHADOW]}>
                <View style={styles.cardRow}>
                  <PetPortrait
                    variant={item.illustration}
                    accentTint={item.accentTint}
                    size={74}
                    borderRadius={16}
                  />
                  <View style={{ flex: 1 }}>
                    <View style={styles.cardHeader}>
                      <View style={styles.nameRow}>
                        <Text style={styles.petName} numberOfLines={1}>
                          {item.petName}
                        </Text>
                        {item.verified && (
                          <ShieldCheck color={COLORS.forest} size={14} />
                        )}
                      </View>
                      <View style={styles.cardHeaderRight}>
                        <Text style={styles.distance}>
                          {item.distanceKm.toFixed(1)} km
                        </Text>
                        <TouchableOpacity onPress={() => toggleSave(item.id)}>
                          <Heart
                            size={16}
                            color={isSaved ? COLORS.rust : COLORS.inkSubtle}
                            fill={isSaved ? COLORS.rust : 'transparent'}
                          />
                        </TouchableOpacity>
                      </View>
                    </View>

                    <Text style={styles.metaLine} numberOfLines={1}>
                      {item.breed} · {item.gender === 'female' ? 'Female' : 'Male'} · {item.ageLabel}
                    </Text>
                    <Text style={styles.subMetaLine} numberOfLines={1}>
                      {item.vaccinated ? 'Vaccinated' : 'Unconfirmed'} · {item.terms} · {item.reg}
                    </Text>

                    <View style={styles.cardFooter}>
                      <View style={styles.ownerRow}>
                        <Text style={styles.ownerName}>{item.ownerName}</Text>
                        <Text style={styles.dot}>·</Text>
                        <Star size={12} color={COLORS.amber} fill={COLORS.amber} />
                        <Text style={styles.rating}>{item.rating.toFixed(1)}</Text>
                      </View>
                      <TouchableOpacity style={styles.viewBtn} activeOpacity={0.85}>
                        <Text style={styles.viewBtnText}>View profile</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </View>
            );
          }}
        />
      </View>

      {/* Pet Switcher Modal */}
      <Modal
        visible={switcherOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSwitcherOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setSwitcherOpen(false)}
        >
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Matching for</Text>
            {SAMPLE_USER_PETS.map((pet) => {
              const selected = pet.id === selectedUserPet.id;
              return (
                <TouchableOpacity
                  key={pet.id}
                  style={[styles.pickerRow, selected && styles.pickerRowActive]}
                  onPress={() => {
                    setSelectedUserPet(pet);
                    setSwitcherOpen(false);
                  }}
                >
                  <PetPortrait
                    variant={pet.illustration}
                    accentTint={pet.accentTint}
                    size={38}
                    borderRadius={12}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.pickerName}>{pet.petName}</Text>
                    <Text style={styles.pickerSub}>
                      {pet.breed} · {pet.gender} · {pet.ageLabel}
                    </Text>
                  </View>
                  {selected && <Check color={COLORS.forest} size={18} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.canvas, paddingHorizontal: 16, paddingTop: 14 },
  topHalf: { flex: 1, justifyContent: 'space-between', paddingBottom: 4 },
  topStack: { gap: 12 },
  bottomHalf: { flex: 1, paddingTop: 10 },
  title: { fontFamily: FONTS.display, fontSize: 28, color: COLORS.ink, letterSpacing: -0.5 },
  subtitle: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkMuted, marginTop: 2 },
  switcher: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: RADII.lg,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  switcherLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  switcherLabel: { fontFamily: FONTS.sans, fontSize: 11, color: COLORS.inkSubtle },
  switcherValue: { fontFamily: FONTS.sansSemi, fontSize: 13.5, color: COLORS.ink, marginTop: 1 },
  searchRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  searchBox: {
    flex: 1,
    height: 44,
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADII.md,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: { flex: 1, fontFamily: FONTS.sans, fontSize: 14, color: COLORS.ink },
  filterBtn: {
    width: 44,
    height: 44,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipsRow: { gap: 6, paddingBottom: 2 },
  chip: {
    height: 34,
    paddingHorizontal: 12,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  chipRadius: { backgroundColor: COLORS.surfaceWarm, borderColor: 'transparent' },
  chipRadiusText: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.ink },
  chipActive: { backgroundColor: COLORS.forest, borderColor: COLORS.forest },
  chipText: { fontFamily: FONTS.sansMedium, fontSize: 12, color: COLORS.inkSecondary },
  chipTextActive: { color: COLORS.white },
  resultBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.hairline,
  },
  resultCount: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.ink },
  privacyHint: { fontFamily: FONTS.sans, fontSize: 11, color: COLORS.inkSubtle },
  listContent: { gap: 12, paddingBottom: 18, paddingRight: 4 },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.hairlineSoft,
    borderRadius: RADII.lg,
    padding: 14,
  },
  cardRow: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 5, flex: 1 },
  petName: { fontFamily: FONTS.sansSemi, fontSize: 16, color: COLORS.ink },
  cardHeaderRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  distance: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.forest },
  metaLine: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkSecondary, marginTop: 2 },
  subMetaLine: { fontFamily: FONTS.sans, fontSize: 11, color: COLORS.inkSubtle, marginTop: 2 },
  cardFooter: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairlineSoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ownerRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ownerName: { fontFamily: FONTS.sansMedium, fontSize: 12, color: COLORS.inkBody },
  dot: { color: COLORS.dividerDot, fontSize: 12 },
  rating: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.ink },
  viewBtn: {
    backgroundColor: COLORS.forest,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADII.md,
  },
  viewBtnText: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.white },
  modalBackdrop: {
    flex: 1,
    backgroundColor: COLORS.backdrop,
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.canvas,
    borderTopLeftRadius: RADII.sheet,
    borderTopRightRadius: RADII.sheet,
    padding: 16,
    gap: 8,
  },
  modalTitle: { fontFamily: FONTS.display, fontSize: 18, color: COLORS.ink, marginBottom: 4 },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: RADII.md,
  },
  pickerRowActive: { backgroundColor: COLORS.surfaceMuted },
  pickerName: { fontFamily: FONTS.sansSemi, fontSize: 14, color: COLORS.ink },
  pickerSub: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkMuted },
});
```

---

## 6. My Pets Screen — `screens/MyPetsScreen.jsx`

Compact cards with the inline **Available / Resting / Matched / Paused** selector dropdown (no bulky 4-button row) and slim footer actions.

```jsx
import React, { useState } from 'react';
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Compass,
  FileCheck2,
  Plus,
  ShieldCheck,
} from 'lucide-react-native';
import PetPortrait from '../components/PetPortrait';
import { CARD_SHADOW, COLORS, FONTS, RADII } from '../theme/tokens';

const STATUS_OPTIONS = [
  { value: 'available', label: 'Available', bg: COLORS.forestTint, text: COLORS.forest },
  { value: 'resting', label: 'Resting', bg: COLORS.surfaceMuted, text: '#57534E' },
  { value: 'matched', label: 'Matched', bg: COLORS.violetBg, text: COLORS.violetText },
  { value: 'not_available', label: 'Paused', bg: COLORS.pausedBg, text: COLORS.pausedText },
];

const INITIAL_PETS = [
  { id: '1', petName: 'Tommy', breed: 'Bulldog', gender: 'male', ageLabel: '2y 8m', status: 'available', verified: true, vaccinated: true, terms: 'Negotiable', reg: 'KCI-440128', hasDoc: true, illustration: 'bulldog', accentTint: '#F4EAE0' },
  { id: '2', petName: 'Simba', breed: 'Labrador Retriever', gender: 'male', ageLabel: '3y 1m', status: 'available', verified: false, vaccinated: true, terms: 'Pick of litter', hasDoc: false, illustration: 'labrador', accentTint: '#EFE9DC' },
  { id: '3', petName: 'Bella', breed: 'Golden Retriever', gender: 'female', ageLabel: '2y 4m', status: 'resting', verified: true, vaccinated: true, terms: '₹6,000', reg: 'KCI-518902', hasDoc: true, illustration: 'golden_retriever', accentTint: '#F5ECDD' },
];

export default function MyPetsScreen({ navigation }) {
  const [pets, setPets] = useState(INITIAL_PETS);
  const [statusModalPetId, setStatusModalPetId] = useState(null);

  const availableCount = pets.filter((p) => p.status === 'available').length;
  const verifiedCount = pets.filter((p) => p.verified).length;
  const activeModalPet = pets.find((p) => p.id === statusModalPetId);

  const updateStatus = (petId, nextStatus) => {
    setPets((prev) =>
      prev.map((p) => (p.id === petId ? { ...p, status: nextStatus } : p))
    );
    setStatusModalPetId(null);
  };

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>My pets</Text>
          <Text style={styles.subtitle}>
            {pets.length} pets · {availableCount} available · {verifiedCount} verified
          </Text>
        </View>
        <TouchableOpacity style={styles.addBtn} activeOpacity={0.85}>
          <Plus color={COLORS.white} size={16} />
          <Text style={styles.addBtnText}>Add pet</Text>
        </TouchableOpacity>
      </View>

      {/* Compact Cards */}
      <FlatList
        data={pets}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator
        renderItem={({ item }) => {
          const st =
            STATUS_OPTIONS.find((o) => o.value === item.status) || STATUS_OPTIONS[0];
          return (
            <View style={[styles.card, CARD_SHADOW]}>
              <View style={styles.mainRow}>
                <PetPortrait
                  variant={item.illustration}
                  accentTint={item.accentTint}
                  size={56}
                  borderRadius={16}
                />
                <View style={{ flex: 1 }}>
                  <View style={styles.topRow}>
                    <View style={styles.nameRow}>
                      <Text style={styles.petName} numberOfLines={1}>
                        {item.petName}
                      </Text>
                      {item.verified && (
                        <ShieldCheck color={COLORS.forest} size={14} />
                      )}
                    </View>

                    <TouchableOpacity
                      style={[styles.statusChip, { backgroundColor: st.bg }]}
                      onPress={() => setStatusModalPetId(item.id)}
                    >
                      <Text style={[styles.statusChipText, { color: st.text }]}>
                        {st.label}
                      </Text>
                      <ChevronDown color={st.text} size={12} />
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.meta} numberOfLines={1}>
                    {item.breed} · {item.gender === 'male' ? 'Male' : 'Female'} · {item.ageLabel}
                  </Text>
                  <Text style={styles.subMeta} numberOfLines={1}>
                    {item.vaccinated ? 'Vaccinated' : 'Vaccines needed'} · {item.terms}
                    {item.reg ? ` · ${item.reg}` : ''}
                  </Text>
                </View>
              </View>

              <View style={styles.footerRow}>
                <View style={styles.footerLeft}>
                  <TouchableOpacity>
                    <Text style={styles.editLink}>Edit profile</Text>
                  </TouchableOpacity>
                  <Text style={styles.dot}>·</Text>
                  {item.hasDoc ? (
                    <View style={styles.docRow}>
                      <FileCheck2 color={COLORS.forest} size={12} />
                      <Text style={styles.docText}>
                        {item.verified ? 'Vet doc verified' : 'Doc uploaded'}
                      </Text>
                    </View>
                  ) : (
                    <Text style={styles.addDocText}>+ Add vet doc</Text>
                  )}
                </View>

                {item.status === 'available' ? (
                  <TouchableOpacity
                    style={styles.matchesBtn}
                    onPress={() => navigation.navigate('Discover')}
                  >
                    <Compass color={COLORS.forest} size={13} />
                    <Text style={styles.matchesText}>Matches</Text>
                    <ArrowUpRight color={COLORS.forest} size={13} />
                  </TouchableOpacity>
                ) : (
                  <Text style={styles.hiddenText}>Hidden</Text>
                )}
              </View>
            </View>
          );
        }}
      />

      {/* Status Selector Modal */}
      <Modal
        visible={!!activeModalPet}
        transparent
        animationType="fade"
        onRequestClose={() => setStatusModalPetId(null)}
      >
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={() => setStatusModalPetId(null)}
        >
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>
              Status for {activeModalPet?.petName}
            </Text>
            {STATUS_OPTIONS.map((opt) => {
              const selected = activeModalPet?.status === opt.value;
              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.optionRow, selected && styles.optionRowSelected]}
                  onPress={() => updateStatus(activeModalPet.id, opt.value)}
                >
                  <Text style={[styles.optionLabel, selected && { fontFamily: FONTS.sansSemi }]}>
                    {opt.label}
                  </Text>
                  {selected && <Check color={COLORS.forest} size={16} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.canvas, paddingHorizontal: 16, paddingTop: 14 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.hairline,
  },
  title: { fontFamily: FONTS.display, fontSize: 28, color: COLORS.ink, letterSpacing: -0.5 },
  subtitle: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkMuted, marginTop: 2 },
  addBtn: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.forest,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  addBtnText: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.white },
  listContent: { gap: 10, paddingTop: 12, paddingBottom: 18 },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.hairlineSoft,
    borderRadius: RADII.lg,
    padding: 14,
  },
  mainRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 5, flex: 1 },
  petName: { fontFamily: FONTS.sansSemi, fontSize: 15, color: COLORS.ink },
  statusChip: {
    height: 28,
    paddingHorizontal: 10,
    borderRadius: RADII.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusChipText: { fontFamily: FONTS.sansSemi, fontSize: 11 },
  meta: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkSecondary, marginTop: 2 },
  subMeta: { fontFamily: FONTS.sans, fontSize: 11, color: COLORS.inkSubtle, marginTop: 2 },
  footerRow: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairlineSoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  footerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  editLink: { fontFamily: FONTS.sansMedium, fontSize: 12, color: COLORS.inkMuted },
  dot: { color: COLORS.dividerDot, fontSize: 12 },
  docRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  docText: { fontFamily: FONTS.sansMedium, fontSize: 11, color: COLORS.forest },
  addDocText: { fontFamily: FONTS.sansMedium, fontSize: 11, color: COLORS.amber },
  matchesBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  matchesText: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.forest },
  hiddenText: { fontFamily: FONTS.sans, fontSize: 11, color: COLORS.inkSubtle },
  backdrop: { flex: 1, backgroundColor: COLORS.backdrop, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADII.sheet,
    borderTopRightRadius: RADII.sheet,
    padding: 16,
    gap: 6,
  },
  sheetTitle: { fontFamily: FONTS.display, fontSize: 18, color: COLORS.ink, marginBottom: 4 },
  optionRow: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: RADII.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionRowSelected: { backgroundColor: COLORS.surfaceMuted },
  optionLabel: { fontFamily: FONTS.sansMedium, fontSize: 14, color: COLORS.ink },
});
```

---

## 7. Requests Screen — `screens/RequestsScreen.jsx`

Connect `inboxList` to `GET /match-requests/inbox`, `sentList` to `GET /match-requests/sent`, and `Accept / Decline` to `PATCH /match-requests/:id/respond`.

```jsx
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import {
  Calendar,
  Check,
  Lock,
  Phone,
  ShieldCheck,
  Star,
} from 'lucide-react-native';
import PetPortrait from '../components/PetPortrait';
import { CARD_SHADOW, COLORS, FONTS, RADII } from '../theme/tokens';

const INITIAL_REQUESTS = [
  {
    id: 'r1',
    direction: 'inbox',
    ownerName: 'Arjun Naik',
    ownerPhone: '+91 98230 41209',
    rating: 4.8,
    city: 'Ichalkaranji',
    verified: true,
    otherPet: 'Bella',
    myPet: 'Simba',
    breed: 'Labrador Retriever',
    proposedDate: '27 Dec 2026',
    timeAgo: '2h ago',
    message:
      "Hi Vishal — Bella is due for her next litter. She's KCI registered with two clean health checks. Open to meeting at a local park or vet clinic first.",
    status: 'new',
    otherIllustration: 'labrador',
    myIllustration: 'labrador',
  },
];

export default function RequestsScreen() {
  const [segment, setSegment] = useState('inbox');
  const [requests, setRequests] = useState(INITIAL_REQUESTS);

  const inbox = useMemo(() => requests.filter((r) => r.direction === 'inbox'), [requests]);
  const sent = useMemo(() => requests.filter((r) => r.direction === 'sent'), [requests]);
  const visible = segment === 'inbox' ? inbox : sent;

  const respond = (id, status) => {
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  return (
    <View style={styles.screen}>
      {/* Pinned Header + Segmented Bar */}
      <View style={styles.header}>
        <Text style={styles.title}>Requests</Text>
        <Text style={styles.subtitle}>Match invitations you have received and sent.</Text>

        <View style={styles.segmented}>
          {[
            { key: 'inbox', label: 'Inbox', count: inbox.length },
            { key: 'sent', label: 'Sent', count: sent.length },
          ].map((tab) => {
            const active = segment === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.segBtn, active && styles.segBtnActive]}
                onPress={() => setSegment(tab.key)}
              >
                <Text style={[styles.segText, active && styles.segTextActive]}>
                  {tab.label}
                </Text>
                <Text style={[styles.segCount, active && { color: COLORS.forest }]}>
                  {tab.count}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.privacyRow}>
          <Lock color={COLORS.forest} size={13} />
          <Text style={styles.privacyText}>
            Phone numbers stay hidden until a match request is accepted.
          </Text>
        </View>
      </View>

      <FlatList
        data={visible}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>
              {segment === 'inbox' ? 'No incoming requests yet' : 'No sent requests yet'}
            </Text>
            <Text style={styles.emptySub}>
              Match invitations will appear here once owners reach out.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.card, CARD_SHADOW]}>
            <View style={styles.cardHeader}>
              <View style={styles.headerLeft}>
                <View style={styles.pairedAvatars}>
                  <PetPortrait variant={item.otherIllustration} size={48} borderRadius={24} />
                  <View style={styles.secondaryAvatar}>
                    <PetPortrait variant={item.myIllustration} size={24} borderRadius={12} />
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.nameRow}>
                    <Text style={styles.ownerName}>{item.ownerName}</Text>
                    {item.verified && <ShieldCheck color={COLORS.forest} size={13} />}
                    <Text style={styles.dot}>·</Text>
                    <Star size={12} color={COLORS.amber} fill={COLORS.amber} />
                    <Text style={styles.rating}>{item.rating.toFixed(1)}</Text>
                  </View>
                  <Text style={styles.pairMeta}>
                    {item.otherPet} → {item.myPet} · {item.breed}
                  </Text>
                </View>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text
                  style={[
                    styles.statusText,
                    { color: item.status === 'new' ? COLORS.amber : COLORS.forest },
                  ]}
                >
                  {item.status === 'new'
                    ? 'New'
                    : item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                </Text>
                <Text style={styles.timeAgo}>{item.timeAgo}</Text>
              </View>
            </View>

            <Text style={styles.message}>{item.message}</Text>

            <View style={styles.dateRow}>
              <Calendar color={COLORS.inkSecondary} size={13} />
              <Text style={styles.dateText}>
                Proposed {item.proposedDate} · {item.city}
              </Text>
            </View>

            {item.direction === 'inbox' && item.status === 'new' && (
              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.declineBtn}
                  onPress={() => respond(item.id, 'declined')}
                >
                  <Text style={styles.declineText}>Decline</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.acceptBtn}
                  onPress={() => respond(item.id, 'accepted')}
                >
                  <Check color={COLORS.white} size={14} />
                  <Text style={styles.acceptText}>Accept request</Text>
                </TouchableOpacity>
              </View>
            )}

            {item.status === 'accepted' && (
              <View style={styles.phoneUnlock}>
                <View>
                  <Text style={styles.unlockLabel}>Direct contact unlocked</Text>
                  <Text style={styles.phone}>{item.ownerPhone}</Text>
                </View>
                <TouchableOpacity
                  style={styles.copyBtn}
                  onPress={() => Clipboard.setStringAsync(item.ownerPhone)}
                >
                  <Phone color={COLORS.forest} size={13} />
                  <Text style={styles.copyText}>Copy number</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.canvas, paddingHorizontal: 16, paddingTop: 14 },
  header: { gap: 10, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: COLORS.hairline },
  title: { fontFamily: FONTS.display, fontSize: 28, color: COLORS.ink, letterSpacing: -0.5 },
  subtitle: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkMuted },
  segmented: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceMuted,
    padding: 4,
    borderRadius: RADII.md,
    gap: 4,
  },
  segBtn: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  segBtnActive: { backgroundColor: COLORS.surface },
  segText: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.inkMuted },
  segTextActive: { color: COLORS.ink },
  segCount: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.inkSubtle },
  privacyRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  privacyText: { fontFamily: FONTS.sans, fontSize: 11, color: COLORS.inkMuted },
  listContent: { gap: 12, paddingTop: 12, paddingBottom: 18 },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.hairlineSoft,
    borderRadius: RADII.lg,
    padding: 16,
    gap: 12,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  pairedAvatars: { position: 'relative', paddingRight: 8, paddingBottom: 4 },
  secondaryAvatar: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ownerName: { fontFamily: FONTS.sansSemi, fontSize: 14, color: COLORS.ink },
  dot: { color: COLORS.dividerDot, fontSize: 12 },
  rating: { fontFamily: FONTS.sansMedium, fontSize: 12, color: COLORS.ink },
  pairMeta: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkMuted, marginTop: 2 },
  statusText: { fontFamily: FONTS.sansSemi, fontSize: 12 },
  timeAgo: { fontFamily: FONTS.sans, fontSize: 11, color: COLORS.inkSubtle, marginTop: 2 },
  message: { fontFamily: FONTS.sans, fontSize: 14, lineHeight: 20, color: COLORS.inkBody },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dateText: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkSubtle },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairlineSoft,
  },
  declineBtn: {
    flex: 1,
    height: 42,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surfaceDecline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  declineText: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.inkMuted },
  acceptBtn: {
    flex: 1,
    height: 42,
    borderRadius: RADII.md,
    backgroundColor: COLORS.forest,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  acceptText: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.white },
  phoneUnlock: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairlineSoft,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  unlockLabel: { fontFamily: FONTS.sans, fontSize: 11, color: COLORS.inkSubtle },
  phone: { fontFamily: FONTS.sansSemi, fontSize: 14, color: COLORS.ink, marginTop: 1 },
  copyBtn: {
    height: 38,
    paddingHorizontal: 14,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surfaceWarm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  copyText: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.forest },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.hairlineSoft,
    borderRadius: RADII.lg,
    padding: 28,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: { fontFamily: FONTS.sansSemi, fontSize: 15, color: COLORS.ink },
  emptySub: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkSubtle, textAlign: 'center' },
});
```

---

## 8. Profile Screen — `screens/ProfileScreen.jsx`

```jsx
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  Bell,
  ChevronRight,
  Heart,
  LogOut,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  Star,
} from 'lucide-react-native';
import { CARD_SHADOW, COLORS, FONTS, RADII } from '../theme/tokens';

export default function ProfileScreen({ navigation }) {
  const [alertsEnabled, setAlertsEnabled] = useState(true);

  return (
    <View style={styles.screen}>
      {/* Pinned Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Profile</Text>
          <Text style={styles.subtitle}>Owner identity, trust score, and privacy settings.</Text>
        </View>
        <TouchableOpacity style={styles.editBtn} activeOpacity={0.8}>
          <Pencil color={COLORS.ink} size={14} />
          <Text style={styles.editBtnText}>Edit</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator
      >
        {/* Owner Identity Card */}
        <View style={[styles.card, CARD_SHADOW]}>
          <View style={styles.identityRow}>
            <View style={styles.avatarRing}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>VJ</Text>
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.nameRow}>
                <Text style={styles.fullName}>Vishal Jadhav</Text>
                <ShieldCheck color={COLORS.forest} size={16} />
              </View>
              <Text style={styles.locationLine}>
                Station Road, Ichalkaranji · Verified owner
              </Text>
              <Text style={styles.email}>vishaljadhav152000@gmail.com</Text>
            </View>
          </View>

          <Text style={styles.bio}>
            Dog & cat owner in Ichalkaranji. Focused on healthy, vet-screened litters and transparent meetups.
          </Text>

          <View style={styles.statsRow}>
            <View style={styles.statCell}>
              <Text style={styles.statLabel}>Trust rating</Text>
              <View style={styles.ratingLine}>
                <Star size={14} color={COLORS.amber} fill={COLORS.amber} />
                <Text style={styles.statValue}>4.8</Text>
              </View>
              <Text style={styles.statSub}>12 reviews</Text>
            </View>

            <TouchableOpacity
              style={[styles.statCell, styles.statDivider]}
              onPress={() => navigation.navigate('My pets')}
            >
              <Text style={styles.statLabel}>Pets</Text>
              <Text style={styles.statValue}>4</Text>
              <Text style={[styles.statSub, { color: COLORS.forest }]}>3 verified</Text>
            </TouchableOpacity>

            <View style={[styles.statCell, styles.statDivider]}>
              <Text style={styles.statLabel}>Matches</Text>
              <Text style={styles.statValue}>4</Text>
              <Text style={styles.statSub}>Completed</Text>
            </View>
          </View>
        </View>

        {/* Trust & Preferences */}
        <Text style={styles.sectionLabel}>Trust & preferences</Text>
        <View style={[styles.groupCard, CARD_SHADOW]}>
          <View style={styles.row}>
            <Phone color={COLORS.forest} size={16} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Phone OTP verified</Text>
              <Text style={styles.rowSub}>+91 98765 43210</Text>
            </View>
            <Text style={styles.rowStatus}>Verified</Text>
          </View>

          <View style={[styles.row, styles.rowBorder]}>
            <ShieldCheck color={COLORS.forest} size={16} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Owner & health docs</Text>
              <Text style={styles.rowSub}>ID + 3 verified pet profiles</Text>
            </View>
            <Text style={styles.rowStatus}>Active</Text>
          </View>

          <TouchableOpacity style={[styles.row, styles.rowBorder]}>
            <MapPin color={COLORS.inkSecondary} size={16} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Discovery area</Text>
              <Text style={styles.rowSub}>Station Road, Ichalkaranji · ~500 m privacy zone</Text>
            </View>
            <ChevronRight color={COLORS.inkSubtle} size={16} />
          </TouchableOpacity>

          <View style={[styles.row, styles.rowBorder]}>
            <Bell color={COLORS.inkSecondary} size={16} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Match request alerts</Text>
              <Text style={styles.rowSub}>Push notifications for new invitations</Text>
            </View>
            <Switch
              value={alertsEnabled}
              onValueChange={setAlertsEnabled}
              trackColor={{ false: COLORS.switchOff, true: COLORS.forest }}
              thumbColor={COLORS.white}
            />
          </View>

          <TouchableOpacity
            style={[styles.row, styles.rowBorder]}
            onPress={() => navigation.navigate('Discover')}
          >
            <Heart color={COLORS.rust} size={16} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>Saved shortlist</Text>
              <Text style={styles.rowSub}>1 pet saved from Discover</Text>
            </View>
            <ChevronRight color={COLORS.inkSubtle} size={16} />
          </TouchableOpacity>
        </View>

        {/* Sign Out */}
        <TouchableOpacity style={[styles.signOutBtn, CARD_SHADOW]}>
          <LogOut color={COLORS.rust} size={16} />
          <Text style={styles.signOutText}>Sign out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.canvas, paddingHorizontal: 16, paddingTop: 14 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.hairline,
  },
  title: { fontFamily: FONTS.display, fontSize: 28, color: COLORS.ink, letterSpacing: -0.5 },
  subtitle: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkMuted, marginTop: 2 },
  editBtn: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  editBtnText: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.ink },
  scrollContent: { gap: 14, paddingTop: 12, paddingBottom: 24 },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.hairlineSoft,
    borderRadius: RADII.lg,
    padding: 16,
    gap: 14,
  },
  identityRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatarRing: { padding: 4, borderRadius: 999, backgroundColor: COLORS.forestTint },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: FONTS.sansSemi, fontSize: 18, color: COLORS.white },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  fullName: { fontFamily: FONTS.display, fontSize: 18, color: COLORS.ink },
  locationLine: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkMuted, marginTop: 2 },
  email: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkSubtle, marginTop: 1 },
  bio: { fontFamily: FONTS.sans, fontSize: 12.5, lineHeight: 18, color: COLORS.inkSecondary },
  statsRow: {
    flexDirection: 'row',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairlineSoft,
  },
  statCell: { flex: 1, paddingHorizontal: 8 },
  statDivider: { borderLeftWidth: 1, borderLeftColor: COLORS.hairline },
  statLabel: { fontFamily: FONTS.sans, fontSize: 11, color: COLORS.inkSubtle },
  ratingLine: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  statValue: { fontFamily: FONTS.sansSemi, fontSize: 16, color: COLORS.ink, marginTop: 2 },
  statSub: { fontFamily: FONTS.sans, fontSize: 11, color: COLORS.inkSubtle, marginTop: 1 },
  sectionLabel: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.inkSubtle, paddingHorizontal: 4 },
  groupCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.hairlineSoft,
    borderRadius: RADII.lg,
    overflow: 'hidden',
  },
  row: {
    paddingHorizontal: 16,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowBorder: { borderTopWidth: 1, borderTopColor: COLORS.hairlineSoft },
  rowTitle: { fontFamily: FONTS.sansMedium, fontSize: 14, color: COLORS.ink },
  rowSub: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkSubtle, marginTop: 1 },
  rowStatus: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.forest },
  signOutBtn: {
    height: 46,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.hairlineSoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  signOutText: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.rust },
});
```

---

## 9. Breeding Age Utility — `utils/breedingAge.js`

Shared by `PetFormSheet` to calculate age labels, enforce recommended minimum breeding age per species, and auto-pick the matching `PetPortrait` variant.

```js
export const MIN_BREEDING_AGE_MONTHS = {
  dog: 12,
  cat: 10,
  rabbit: 6,
  bird: 12,
  horse: 36,
  other: 12,
};

export function computeAgeMonths(dateOfBirth) {
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return 0;
  const now = new Date();
  const months =
    (now.getFullYear() - dob.getFullYear()) * 12 +
    (now.getMonth() - dob.getMonth());
  return Math.max(0, months);
}

export function formatAgeLabel(ageMonths) {
  if (ageMonths <= 0) return 'Under 1m';
  const years = Math.floor(ageMonths / 12);
  const months = ageMonths % 12;
  if (years === 0) return `${months}m`;
  if (months === 0) return `${years}y`;
  return `${years}y ${months}m`;
}

export function isBreedingAgeEligible(species, dateOfBirth) {
  const minMonths = MIN_BREEDING_AGE_MONTHS[species] ?? 12;
  return computeAgeMonths(dateOfBirth) >= minMonths;
}

export function pickIllustrationForBreed(species, breed) {
  const b = (breed || '').toLowerCase();
  if (species === 'cat') {
    if (b.includes('siamese')) {
      return { illustration: 'siamese_cat', accentTint: '#EAEAF0' };
    }
    return { illustration: 'persian_cat', accentTint: '#EDE9F2' };
  }
  if (b.includes('bulldog') && !b.includes('french')) {
    return { illustration: 'bulldog', accentTint: '#F4EAE0' };
  }
  if (b.includes('french') || b.includes('pug')) {
    return { illustration: 'pug', accentTint: '#F2ECE3' };
  }
  if (b.includes('golden')) {
    return { illustration: 'golden_retriever', accentTint: '#F5ECDD' };
  }
  if (b.includes('beagle')) {
    return { illustration: 'beagle', accentTint: '#F2E7DF' };
  }
  if (b.includes('shepherd') || b.includes('husky')) {
    return { illustration: 'german_shepherd', accentTint: '#EAE6DF' };
  }
  return { illustration: 'labrador', accentTint: '#EFE9DC' };
}
```

---

## 10. Filter Modal — `components/FilterSheet.jsx`

Bottom-sheet modal for `DiscoverScreen` with radius slider + presets, 4 filter switches, breeding terms chips, and sort segmented control.

```jsx
import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { RotateCcw, X } from 'lucide-react-native';
import { CARD_SHADOW, COLORS, FONTS, RADII } from '../theme/tokens';

const RADIUS_PRESETS = [2, 5, 10, 25, 50];

const FEE_OPTIONS = [
  { value: 'all', label: 'Any terms' },
  { value: 'free', label: 'No fee' },
  { value: 'pick_of_litter', label: 'Pick of litter' },
  { value: 'negotiable', label: 'Negotiable' },
  { value: 'fee', label: 'Stud fee' },
];

const SORT_OPTIONS = [
  { value: 'nearest', label: 'Nearest' },
  { value: 'verified', label: 'Verified first' },
  { value: 'rating', label: 'Top rated' },
];

export default function FilterSheet({
  visible,
  filters,
  resultCount,
  activePetBreed,
  onChange,
  onReset,
  onClose,
}) {
  const toggleField = (key) => {
    onChange({ ...filters, [key]: !filters[key] });
  };

  const criteriaRows = [
    {
      key: 'sameBreedOnly',
      title: `Same breed only (${activePetBreed})`,
      desc: 'Only show exact breed matches for purebred litters',
    },
    {
      key: 'verifiedOnly',
      title: 'Verified profiles only',
      desc: 'Admin-checked health certificate or pedigree docs',
    },
    {
      key: 'vaccinatedOnly',
      title: 'Vaccinations up to date',
      desc: 'Owner-attested current annual vaccines',
    },
    {
      key: 'pedigreeOnly',
      title: 'KCI / Pedigree registered',
      desc: 'Includes registration number on file',
    },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          {/* Drag Handle */}
          <View style={styles.handleWrap}>
            <View style={styles.handle} />
          </View>

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Filter matches</Text>
            <View style={styles.headerActions}>
              <TouchableOpacity
                style={styles.resetBtn}
                onPress={onReset}
                activeOpacity={0.7}
              >
                <RotateCcw size={14} color={COLORS.inkMuted} />
                <Text style={styles.resetText}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.iconBtn}
                onPress={onClose}
                accessibilityLabel="Close filters"
              >
                <X size={20} color={COLORS.inkMuted} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Scrollable Body */}
          <ScrollView
            style={styles.body}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Search Radius */}
            <View>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>Search radius</Text>
                <Text style={styles.radiusValue}>Within {filters.radiusKm} km</Text>
              </View>

              <Slider
                minimumValue={2}
                maximumValue={50}
                step={1}
                value={filters.radiusKm}
                onValueChange={(val) =>
                  onChange({ ...filters, radiusKm: Math.round(val) })
                }
                minimumTrackTintColor={COLORS.forest}
                maximumTrackTintColor={COLORS.switchOff}
                thumbTintColor={COLORS.forest}
                style={styles.slider}
              />

              <View style={styles.segmented}>
                {RADIUS_PRESETS.map((km) => {
                  const active = filters.radiusKm === km;
                  return (
                    <TouchableOpacity
                      key={km}
                      onPress={() => onChange({ ...filters, radiusKm: km })}
                      style={[styles.segmentBtn, active && styles.segmentBtnActive]}
                    >
                      <Text
                        style={[
                          styles.segmentText,
                          active && styles.segmentTextActive,
                        ]}
                      >
                        {km} km
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Breeding & Health Criteria */}
            <View style={styles.groupCard}>
              {criteriaRows.map((item, idx) => (
                <View
                  key={item.key}
                  style={[styles.switchRow, idx > 0 && styles.rowBorder]}
                >
                  <View style={{ flex: 1, paddingRight: 12 }}>
                    <Text style={styles.rowTitle}>{item.title}</Text>
                    <Text style={styles.rowDesc}>{item.desc}</Text>
                  </View>
                  <Switch
                    value={!!filters[item.key]}
                    onValueChange={() => toggleField(item.key)}
                    trackColor={{ false: COLORS.switchOff, true: COLORS.forest }}
                    thumbColor={COLORS.white}
                  />
                </View>
              ))}
            </View>

            {/* Breeding Terms */}
            <View>
              <Text style={[styles.sectionTitle, { marginBottom: 10 }]}>
                Breeding terms
              </Text>
              <View style={styles.chipWrap}>
                {FEE_OPTIONS.map((opt) => {
                  const active = filters.studFeeType === opt.value;
                  return (
                    <TouchableOpacity
                      key={opt.value}
                      onPress={() =>
                        onChange({ ...filters, studFeeType: opt.value })
                      }
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text
                        style={[styles.chipText, active && styles.chipTextActive]}
                      >
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Sort Order */}
            <View>
              <Text style={[styles.sectionTitle, { marginBottom: 10 }]}>
                Sort results by
              </Text>
              <View style={styles.segmented}>
                {SORT_OPTIONS.map((opt) => {
                  const active = filters.sortBy === opt.value;
                  return (
                    <TouchableOpacity
                      key={opt.value}
                      onPress={() => onChange({ ...filters, sortBy: opt.value })}
                      style={[styles.segmentBtn, active && styles.segmentBtnActive]}
                    >
                      <Text
                        style={[
                          styles.segmentText,
                          active && styles.segmentTextActive,
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </ScrollView>

          {/* Footer CTA */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.cta} onPress={onClose} activeOpacity={0.85}>
              <Text style={styles.ctaText}>
                Show {resultCount} compatible {resultCount === 1 ? 'pet' : 'pets'}
              </Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.backdrop,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.canvas,
    borderTopLeftRadius: RADII.sheet,
    borderTopRightRadius: RADII.sheet,
    maxHeight: '88%',
    borderTopWidth: 1,
    borderColor: '#E7E0D5',
  },
  handleWrap: { paddingTop: 12, paddingBottom: 4, alignItems: 'center' },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.switchOff },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E7E0D5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontFamily: FONTS.display, fontSize: 18, color: COLORS.ink },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  resetBtn: {
    minHeight: 40,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  resetText: { fontFamily: FONTS.sansMedium, fontSize: 12, color: COLORS.inkMuted },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flexGrow: 0 },
  bodyContent: { padding: 20, gap: 20 },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  sectionTitle: { fontFamily: FONTS.sansSemi, fontSize: 14, color: COLORS.ink },
  radiusValue: { fontFamily: FONTS.sansSemi, fontSize: 14, color: COLORS.forest },
  slider: { width: '100%', height: 36, marginBottom: 10 },
  segmented: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: RADII.md,
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 38,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: {
    backgroundColor: COLORS.surface,
    ...CARD_SHADOW,
  },
  segmentText: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.inkMuted },
  segmentTextActive: { color: COLORS.ink },
  groupCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: '#E7E0D5',
    overflow: 'hidden',
  },
  switchRow: {
    paddingHorizontal: 16,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowBorder: { borderTopWidth: 1, borderTopColor: '#F0EAE0' },
  rowTitle: { fontFamily: FONTS.sansMedium, fontSize: 14, color: COLORS.ink },
  rowDesc: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkSubtle, marginTop: 2 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: '#E7E0D5',
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: { backgroundColor: COLORS.forest, borderColor: COLORS.forest },
  chipText: { fontFamily: FONTS.sansMedium, fontSize: 12, color: COLORS.inkSecondary },
  chipTextActive: { color: COLORS.white },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E7E0D5',
    backgroundColor: COLORS.surface,
  },
  cta: {
    height: 48,
    borderRadius: RADII.md,
    backgroundColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { fontFamily: FONTS.sansSemi, fontSize: 14, color: COLORS.white },
});
```

> Mount inside `DiscoverScreen.jsx`:
> `<FilterSheet visible={filterOpen} filters={filters} resultCount={filteredPets.length} activePetBreed={activePet.breed} onChange={setFilters} onReset={resetFilters} onClose={() => setFilterOpen(false)} />`

---

## 11. Pet Detail & Match Request Modal — `components/PetDetailSheet.jsx`

Full detail bottom sheet with health & vaccination disclosure, certificate preview toggle, owner trust card, inline report form, and match request composer with shared-lineage attestation.

```jsx
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  FileCheck2,
  Flag,
  Heart,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react-native';
import PetPortrait from './PetPortrait';
import { COLORS, FONTS, RADII } from '../theme/tokens';

const REPORT_REASONS = [
  { value: 'underage_pet', label: 'Pet appears under breeding age' },
  { value: 'no_health_docs', label: 'Misleading health or vaccine claim' },
  { value: 'spam', label: 'Duplicate or spam listing' },
  { value: 'scam', label: 'Suspicious fee or scam behavior' },
  { value: 'abuse_concern', label: 'Animal welfare concern' },
];

export default function PetDetailSheet({
  pet,
  activeUserPet,
  isShortlisted,
  alreadyRequested,
  onToggleShortlist,
  onSendRequest,
  onReportPet,
  onClose,
}) {
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [showCertModal, setShowCertModal] = useState(false);
  const [proposedDate, setProposedDate] = useState('2026-12-28');
  const [message, setMessage] = useState('');
  const [sharedLineageAck, setSharedLineageAck] = useState(false);
  const [reportReason, setReportReason] = useState('no_health_docs');
  const [reportDetails, setReportDetails] = useState('');

  if (!pet) return null;

  const firstName = pet.owner.name.split(' ')[0];

  const formatStudTerms = () => {
    switch (pet.studFeeType) {
      case 'fee':
        return pet.studFee
          ? `₹${pet.studFee.toLocaleString('en-IN')} stud fee`
          : 'Stud fee';
      case 'pick_of_litter':
        return 'Pick of litter';
      case 'free':
        return 'No fee (mutual)';
      default:
        return 'Terms negotiable';
    }
  };

  const handleRequestSubmit = () => {
    if (!sharedLineageAck) return;
    const defaultMsg =
      message.trim() ||
      `Hi ${firstName}, interested in introducing ${activeUserPet.petName} (${activeUserPet.breed}) and ${pet.petName}. Happy to share vet records first.`;
    onSendRequest(pet, proposedDate, defaultMsg);
    setShowRequestForm(false);
    setMessage('');
    setSharedLineageAck(false);
  };

  const handleReportSubmit = () => {
    onReportPet(
      pet,
      reportReason,
      reportDetails.trim() || 'Flagged from Discover detail view'
    );
    setShowReportForm(false);
    setReportDetails('');
  };

  return (
    <Modal visible={!!pet} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.backdrop} onPress={onClose}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            {/* Handle */}
            <View style={styles.handleWrap}>
              <View style={styles.handle} />
            </View>

            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.headerContext} numberOfLines={1}>
                Matching for {activeUserPet.petName}
              </Text>
              <View style={styles.headerActions}>
                <TouchableOpacity
                  onPress={() => onToggleShortlist(pet.id)}
                  style={[
                    styles.iconBtn,
                    isShortlisted && { backgroundColor: 'rgba(154,52,18,0.10)' },
                  ]}
                  accessibilityLabel={
                    isShortlisted ? 'Remove from shortlist' : 'Save to shortlist'
                  }
                >
                  <Heart
                    size={19}
                    color={isShortlisted ? COLORS.rust : COLORS.inkMuted}
                    fill={isShortlisted ? COLORS.rust : 'none'}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setShowReportForm((v) => !v)}
                  style={styles.iconBtn}
                  accessibilityLabel="Report profile"
                >
                  <Flag size={17} color={COLORS.inkMuted} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={onClose}
                  style={styles.iconBtn}
                  accessibilityLabel="Close pet profile"
                >
                  <X size={20} color={COLORS.inkMuted} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Body */}
            <ScrollView
              style={{ flexGrow: 0 }}
              contentContainerStyle={styles.bodyContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {/* Identity */}
              <View style={styles.identityRow}>
                <PetPortrait
                  variant={pet.illustration}
                  accentTint={pet.accentTint}
                  size={92}
                  borderRadius={18}
                  accessibilityLabel={`${pet.petName} portrait`}
                />
                <View style={{ flex: 1 }}>
                  <View style={styles.nameRow}>
                    <Text style={styles.petName} numberOfLines={1}>
                      {pet.petName}
                    </Text>
                    <Text style={styles.distance}>
                      {pet.distanceKm.toFixed(1)} km away
                    </Text>
                  </View>
                  <Text style={styles.metaLine}>
                    {pet.breed} · {pet.gender} · {pet.ageLabel}
                  </Text>
                  <View style={styles.badgeLine}>
                    {pet.verified ? (
                      <View style={styles.verifiedInline}>
                        <ShieldCheck size={14} color={COLORS.forest} />
                        <Text style={styles.verifiedText}>Docs admin-verified</Text>
                      </View>
                    ) : (
                      <Text style={styles.unverifiedText}>
                        Owner-disclosed health info
                      </Text>
                    )}
                    <Text style={styles.metaDot}>·</Text>
                    <Text style={styles.termsText}>{formatStudTerms()}</Text>
                  </View>
                </View>
              </View>

              {/* Key Facts */}
              <View style={styles.factsGrid}>
                <View style={styles.factCell}>
                  <Text style={styles.factLabel}>Weight</Text>
                  <Text style={styles.factValue}>{pet.weightKg} kg</Text>
                </View>
                <View style={styles.factCell}>
                  <Text style={styles.factLabel}>Coat</Text>
                  <Text style={styles.factValue} numberOfLines={1}>
                    {pet.coatColor}
                  </Text>
                </View>
                <View style={styles.factCell}>
                  <Text style={styles.factLabel}>Registry</Text>
                  <Text style={styles.factValue} numberOfLines={1}>
                    {pet.registrationNumber || 'Unregistered'}
                  </Text>
                </View>
              </View>

              {/* Temperament */}
              <View>
                <Text style={styles.sectionLabel}>Temperament & notes</Text>
                <Text style={styles.bioText}>{pet.description}</Text>
              </View>

              {/* Health Disclosure */}
              <View style={styles.card}>
                <View style={styles.cardHeaderRow}>
                  <Text style={styles.cardTitle}>
                    Health & vaccination disclosure
                  </Text>
                  {pet.healthChecks?.certificateUploaded && (
                    <TouchableOpacity
                      onPress={() => setShowCertModal((v) => !v)}
                      style={styles.certBtn}
                    >
                      <FileCheck2 size={14} color={COLORS.forest} />
                      <Text style={styles.certBtnText}>
                        {showCertModal ? 'Hide doc' : 'Preview doc'}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>

                <View style={styles.healthGrid}>
                  <View style={styles.healthCell}>
                    <Text style={styles.factLabel}>Vaccinations</Text>
                    <Text style={styles.healthValue}>
                      {pet.vaccinationUpToDate ? 'Up to date (claimed)' : 'Not updated'}
                    </Text>
                  </View>
                  <View style={styles.healthCell}>
                    <Text style={styles.factLabel}>Last vet checkup</Text>
                    <Text style={styles.healthValue}>
                      {pet.healthChecks?.lastVetCheckup || 'Not listed'}
                    </Text>
                  </View>
                  {pet.healthChecks?.hipScoreOrEquivalent ? (
                    <View style={styles.healthCell}>
                      <Text style={styles.factLabel}>Screening result</Text>
                      <Text style={styles.healthValue}>
                        {pet.healthChecks.hipScoreOrEquivalent}
                      </Text>
                    </View>
                  ) : null}
                  <View style={styles.healthCell}>
                    <Text style={styles.factLabel}>Age eligibility</Text>
                    <Text style={[styles.healthValue, { color: COLORS.forest }]}>
                      Eligible ({pet.ageLabel})
                    </Text>
                  </View>
                </View>

                {showCertModal && pet.healthChecks?.certificateUploaded && (
                  <View style={styles.certPreview}>
                    <Text style={styles.certTitle}>
                      {pet.healthChecks.certificateTitle ||
                        'Uploaded Veterinary Certificate'}
                    </Text>
                    <Text style={styles.certSub}>
                      {pet.verified
                        ? 'Reviewed by PetMate verification team against owner-submitted clinic seal and date.'
                        : 'Uploaded by owner — pending manual team review.'}
                    </Text>
                  </View>
                )}

                {!pet.verified && (
                  <Text style={styles.disclaimer}>
                    Health details above are disclosed by the owner. Ask to inspect original vet booklets at meetup.
                  </Text>
                )}
              </View>

              {/* Owner Card */}
              <View style={styles.card}>
                <View style={styles.ownerRow}>
                  <Text style={styles.ownerName}>{pet.owner.name}</Text>
                  {pet.owner.phoneVerified && (
                    <View style={styles.verifiedInline}>
                      <Phone size={12} color={COLORS.forest} />
                      <Text style={styles.phoneVerifiedText}>Phone verified</Text>
                    </View>
                  )}
                </View>
                <View style={styles.ownerMetaRow}>
                  <MapPin size={12} color={COLORS.inkSubtle} />
                  <Text style={styles.ownerMeta}>
                    {pet.owner.neighborhood}, {pet.owner.city}
                  </Text>
                  <Text style={styles.metaDot}>·</Text>
                  <Star size={12} color={COLORS.amber} fill={COLORS.amber} />
                  <Text style={styles.ownerRating}>
                    {pet.owner.rating.toFixed(1)} ({pet.owner.totalRatings})
                  </Text>
                </View>
              </View>

              {/* Report Inline Form */}
              {showReportForm && (
                <View style={[styles.card, { borderColor: '#E7D3CE', gap: 10 }]}>
                  <View style={styles.cardHeaderRow}>
                    <Text style={[styles.cardTitle, { color: COLORS.rust }]}>
                      Report listing
                    </Text>
                    <TouchableOpacity onPress={() => setShowReportForm(false)}>
                      <Text style={styles.cancelLink}>Cancel</Text>
                    </TouchableOpacity>
                  </View>
                  <View style={{ gap: 6 }}>
                    {REPORT_REASONS.map((r) => {
                      const active = reportReason === r.value;
                      return (
                        <TouchableOpacity
                          key={r.value}
                          onPress={() => setReportReason(r.value)}
                          style={[
                            styles.reasonOption,
                            active && styles.reasonOptionActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.reasonText,
                              active && { color: COLORS.rust, fontFamily: FONTS.sansSemi },
                            ]}
                          >
                            {r.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    multiline
                    numberOfLines={2}
                    placeholder="Share brief context for our review team..."
                    placeholderTextColor={COLORS.inkSubtle}
                    value={reportDetails}
                    onChangeText={setReportDetails}
                  />
                  <TouchableOpacity
                    style={[styles.cta, { backgroundColor: COLORS.rust, height: 44 }]}
                    onPress={handleReportSubmit}
                  >
                    <Text style={styles.ctaText}>Submit report</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Match Request Composer */}
              {showRequestForm && !alreadyRequested && (
                <View style={[styles.card, { borderColor: 'rgba(31,78,61,0.3)', gap: 12 }]}>
                  <View style={styles.cardHeaderRow}>
                    <Text style={styles.cardTitle}>
                      Match request for {pet.petName}
                    </Text>
                    <Text style={styles.offeringText}>
                      Offering {activeUserPet.petName}
                    </Text>
                  </View>

                  <View>
                    <Text style={styles.fieldLabel}>Preferred meetup date (YYYY-MM-DD)</Text>
                    <View style={styles.iconInputWrap}>
                      <Calendar size={16} color={COLORS.inkSubtle} />
                      <TextInput
                        style={styles.iconInput}
                        value={proposedDate}
                        onChangeText={setProposedDate}
                        placeholder="2026-12-28"
                        placeholderTextColor={COLORS.inkSubtle}
                      />
                    </View>
                  </View>

                  <View>
                    <Text style={styles.fieldLabel}>Note to {firstName}</Text>
                    <TextInput
                      style={[styles.input, styles.textArea]}
                      multiline
                      numberOfLines={3}
                      value={message}
                      onChangeText={setMessage}
                      placeholder={`Hi ${firstName}, interested in a calm introduction between ${activeUserPet.petName} and ${pet.petName}...`}
                      placeholderTextColor={COLORS.inkSubtle}
                    />
                  </View>

                  <TouchableOpacity
                    style={styles.checkboxRow}
                    onPress={() => setSharedLineageAck((v) => !v)}
                    activeOpacity={0.7}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        sharedLineageAck && styles.checkboxChecked,
                      ]}
                    >
                      {sharedLineageAck && <Check size={12} color={COLORS.white} />}
                    </View>
                    <Text style={styles.checkboxText}>
                      I confirm {activeUserPet.petName} and {pet.petName} do not share known parents or the same litter.
                    </Text>
                  </TouchableOpacity>

                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TouchableOpacity
                      style={styles.secondaryBtn}
                      onPress={() => setShowRequestForm(false)}
                    >
                      <Text style={styles.secondaryBtnText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.cta,
                        { flex: 2, height: 44 },
                        !sharedLineageAck && { opacity: 0.45 },
                      ]}
                      disabled={!sharedLineageAck}
                      onPress={handleRequestSubmit}
                    >
                      <Text style={styles.ctaText}>Send match request</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </ScrollView>

            {/* Sticky Bottom CTA */}
            <View style={styles.footer}>
              {alreadyRequested ? (
                <View style={styles.sentBanner}>
                  <CheckCircle2 size={16} color={COLORS.forest} />
                  <Text style={styles.sentBannerText}>Match request sent</Text>
                </View>
              ) : !showRequestForm ? (
                <TouchableOpacity
                  style={styles.cta}
                  onPress={() => setShowRequestForm(true)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.ctaText}>
                    Request match for {activeUserPet.petName}
                  </Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.privacyHint}>
                  <AlertTriangle size={14} color={COLORS.amber} />
                  <Text style={styles.privacyHintText}>
                    Your phone number is shared only if {firstName} accepts
                  </Text>
                </View>
              )}
            </View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.50)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.canvas,
    borderTopLeftRadius: RADII.sheet,
    borderTopRightRadius: RADII.sheet,
    maxHeight: '92%',
    borderTopWidth: 1,
    borderColor: '#E7E0D5',
  },
  handleWrap: {
    paddingTop: 10,
    paddingBottom: 4,
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADII.sheet,
    borderTopRightRadius: RADII.sheet,
    alignItems: 'center',
  },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.switchOff },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E7E0D5',
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerContext: { fontFamily: FONTS.sansMedium, fontSize: 12, color: COLORS.inkSubtle, flex: 1 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyContent: { padding: 20, gap: 18 },
  identityRow: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  nameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  petName: { fontFamily: FONTS.display, fontSize: 22, color: COLORS.ink, flexShrink: 1 },
  distance: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.forest },
  metaLine: { fontFamily: FONTS.sans, fontSize: 13.5, color: COLORS.inkSecondary, marginTop: 2 },
  badgeLine: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 8 },
  verifiedInline: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  verifiedText: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.forest },
  unverifiedText: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkSubtle },
  metaDot: { color: COLORS.dividerDot },
  termsText: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkMuted },
  factsGrid: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: '#E7E0D5',
    borderRadius: RADII.lg,
    padding: 14,
    gap: 12,
  },
  factCell: { flex: 1 },
  factLabel: { fontFamily: FONTS.sans, fontSize: 11, color: COLORS.inkSubtle },
  factValue: { fontFamily: FONTS.sansSemi, fontSize: 13.5, color: COLORS.ink, marginTop: 2 },
  sectionLabel: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.inkSubtle, marginBottom: 6 },
  bioText: { fontFamily: FONTS.sans, fontSize: 14, lineHeight: 21, color: COLORS.inkBody },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: '#E7E0D5',
    borderRadius: RADII.lg,
    padding: 15,
    gap: 10,
  },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  cardTitle: { fontFamily: FONTS.sansSemi, fontSize: 14, color: COLORS.ink },
  certBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  certBtnText: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.forest },
  healthGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  healthCell: { width: '46%' },
  healthValue: { fontFamily: FONTS.sansMedium, fontSize: 12.5, color: COLORS.ink, marginTop: 2 },
  certPreview: {
    padding: 12,
    borderRadius: RADII.md,
    backgroundColor: COLORS.canvas,
    borderWidth: 1,
    borderColor: '#E7E0D5',
    gap: 4,
  },
  certTitle: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.ink },
  certSub: { fontFamily: FONTS.sans, fontSize: 11.5, color: COLORS.inkMuted, lineHeight: 16 },
  disclaimer: {
    fontFamily: FONTS.sans,
    fontSize: 11,
    color: COLORS.inkSubtle,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0EAE0',
  },
  ownerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ownerName: { fontFamily: FONTS.sansSemi, fontSize: 14, color: COLORS.ink },
  phoneVerifiedText: { fontFamily: FONTS.sans, fontSize: 11, color: COLORS.inkMuted },
  ownerMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  ownerMeta: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkSubtle },
  ownerRating: { fontFamily: FONTS.sansMedium, fontSize: 12, color: COLORS.ink },
  cancelLink: { fontFamily: FONTS.sansMedium, fontSize: 12, color: COLORS.inkSubtle },
  reasonOption: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: RADII.sm,
    borderWidth: 1,
    borderColor: '#E7E0D5',
    backgroundColor: COLORS.canvas,
  },
  reasonOptionActive: { borderColor: COLORS.rust, backgroundColor: '#FDF4F2' },
  reasonText: { fontFamily: FONTS.sans, fontSize: 12.5, color: COLORS.ink },
  offeringText: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkMuted },
  fieldLabel: { fontFamily: FONTS.sansMedium, fontSize: 12, color: COLORS.inkMuted, marginBottom: 5 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    backgroundColor: COLORS.canvas,
    borderRadius: RADII.md,
    paddingHorizontal: 12,
    fontFamily: FONTS.sans,
    fontSize: 13.5,
    color: COLORS.ink,
  },
  textArea: { minHeight: 72, paddingTop: 10, textAlignVertical: 'top' },
  iconInputWrap: {
    height: 44,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    backgroundColor: COLORS.canvas,
    borderRadius: RADII.md,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconInput: { flex: 1, fontFamily: FONTS.sans, fontSize: 13.5, color: COLORS.ink },
  checkboxRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: COLORS.hairlineStrong,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: COLORS.forest, borderColor: COLORS.forest },
  checkboxText: { flex: 1, fontFamily: FONTS.sans, fontSize: 12, lineHeight: 17, color: COLORS.inkMuted },
  secondaryBtn: {
    flex: 1,
    height: 44,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: { fontFamily: FONTS.sansMedium, fontSize: 13.5, color: COLORS.inkSecondary },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E7E0D5',
    backgroundColor: COLORS.surface,
  },
  cta: {
    height: 48,
    borderRadius: RADII.md,
    backgroundColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { fontFamily: FONTS.sansSemi, fontSize: 14, color: COLORS.white },
  sentBanner: {
    height: 48,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surfaceWarm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  sentBannerText: { fontFamily: FONTS.sansSemi, fontSize: 14, color: COLORS.forest },
  privacyHint: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 32 },
  privacyHintText: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkSubtle },
});
```

> Mount inside `DiscoverScreen.jsx`:
> `<PetDetailSheet pet={selectedPet} activeUserPet={activePet} isShortlisted={selectedPet ? savedIds.includes(selectedPet.id) : false} alreadyRequested={selectedPet ? requestedIds.includes(selectedPet.id) : false} onToggleShortlist={toggleSave} onSendRequest={handleSendRequest} onReportPet={handleReportPet} onClose={() => setSelectedPet(null)} />`

---

## 12. Add / Edit Pet Modal — `components/PetFormSheet.jsx`

Complete Add/Edit Pet bottom-sheet modal with live minimum breeding-age eligibility notice, availability selector, vaccination & KCI/pedigree switches, certificate picker (`expo-document-picker` compatible), breeding terms, and self-attestation.

```jsx
import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Trash2,
  Upload,
  X,
} from 'lucide-react-native';
import {
  MIN_BREEDING_AGE_MONTHS,
  computeAgeMonths,
  formatAgeLabel,
  isBreedingAgeEligible,
  pickIllustrationForBreed,
} from '../utils/breedingAge';
import { CARD_SHADOW, COLORS, FONTS, RADII } from '../theme/tokens';

const SPECIES_LIST = [
  { value: 'dog', label: 'Dog' },
  { value: 'cat', label: 'Cat' },
  { value: 'rabbit', label: 'Rabbit' },
  { value: 'bird', label: 'Bird' },
  { value: 'horse', label: 'Horse' },
  { value: 'other', label: 'Other' },
];

const FEE_TYPES = [
  { value: 'negotiable', label: 'Negotiable' },
  { value: 'pick_of_litter', label: 'Pick of litter' },
  { value: 'free', label: 'No fee' },
  { value: 'fee', label: 'Stud fee' },
];

const STATUS_OPTIONS = [
  { value: 'available', label: 'Available' },
  { value: 'resting', label: 'Resting' },
  { value: 'matched', label: 'Matched' },
  { value: 'not_available', label: 'Not available' },
];

export default function PetFormSheet({
  visible,
  editingPet,
  onSave,
  onDelete,
  onPickDocument, // Optional: async () => ({ name, uri }) using expo-document-picker
  onClose,
}) {
  const [petName, setPetName] = useState('');
  const [species, setSpecies] = useState('dog');
  const [breed, setBreed] = useState('');
  const [gender, setGender] = useState('male');
  const [dateOfBirth, setDateOfBirth] = useState('2024-06-01');
  const [vaccinationUpToDate, setVaccinationUpToDate] = useState(true);
  const [pedigreeCertified, setPedigreeCertified] = useState(false);
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [studFeeType, setStudFeeType] = useState('negotiable');
  const [studFee, setStudFee] = useState('');
  const [breedingStatus, setBreedingStatus] = useState('available');
  const [certificateFileName, setCertificateFileName] = useState('');
  const [description, setDescription] = useState('');
  const [attested, setAttested] = useState(false);

  useEffect(() => {
    if (!visible) return;
    if (editingPet) {
      setPetName(editingPet.petName);
      setSpecies(editingPet.species || 'dog');
      setBreed(editingPet.breed);
      setGender(editingPet.gender || 'male');
      setDateOfBirth(editingPet.dateOfBirth || '2024-06-01');
      setVaccinationUpToDate(!!editingPet.vaccinationUpToDate);
      setPedigreeCertified(!!editingPet.pedigreeCertified);
      setRegistrationNumber(editingPet.registrationNumber || '');
      setStudFeeType(editingPet.studFeeType || 'negotiable');
      setStudFee(editingPet.studFee ? String(editingPet.studFee) : '');
      setBreedingStatus(editingPet.breedingStatus || 'available');
      setCertificateFileName(editingPet.certificateFileName || '');
      setDescription(editingPet.description || '');
      setAttested(true);
    } else {
      setPetName('');
      setSpecies('dog');
      setBreed('');
      setGender('male');
      setDateOfBirth('2024-06-01');
      setVaccinationUpToDate(true);
      setPedigreeCertified(false);
      setRegistrationNumber('');
      setStudFeeType('negotiable');
      setStudFee('');
      setBreedingStatus('available');
      setCertificateFileName('');
      setDescription('');
      setAttested(false);
    }
  }, [visible, editingPet]);

  const ageMonths = computeAgeMonths(dateOfBirth);
  const ageLabel = formatAgeLabel(ageMonths);
  const eligible = isBreedingAgeEligible(species, dateOfBirth);
  const minMonths = MIN_BREEDING_AGE_MONTHS[species] ?? 12;
  const canSave = petName.trim().length > 0 && breed.trim().length > 0 && attested;

  const handleUploadPress = async () => {
    if (!onPickDocument) return;
    const picked = await onPickDocument();
    if (picked?.name) setCertificateFileName(picked.name);
  };

  const handleSave = () => {
    if (!canSave) return;
    const visual = editingPet
      ? { illustration: editingPet.illustration, accentTint: editingPet.accentTint }
      : pickIllustrationForBreed(species, breed);

    const savedPet = {
      id: editingPet?.id || `my-pet-${Date.now()}`,
      petName: petName.trim(),
      species,
      breed: breed.trim(),
      gender,
      dateOfBirth,
      ageLabel,
      ageMonths,
      breedingEligible: eligible,
      breedingStatus: eligible ? breedingStatus : 'not_available',
      verified: editingPet?.verified ?? false,
      vaccinationUpToDate,
      pedigreeCertified,
      registrationNumber: pedigreeCertified
        ? registrationNumber.trim() || undefined
        : undefined,
      studFeeType,
      studFee:
        studFeeType === 'fee' && studFee
          ? Math.max(0, Number(studFee))
          : undefined,
      lastVetCheckup: editingPet?.lastVetCheckup || 'Dec 2026',
      certificateFileName: certificateFileName || undefined,
      description: description.trim() || undefined,
      illustration: visual.illustration,
      accentTint: visual.accentTint,
    };

    onSave(savedPet, !editingPet);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.backdrop} onPress={onClose}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.handleWrap}>
              <View style={styles.handle} />
            </View>

            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>
                {editingPet ? `Edit ${editingPet.petName}` : 'Add pet profile'}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                {editingPet && onDelete && (
                  <TouchableOpacity
                    style={styles.iconBtn}
                    onPress={() => {
                      onDelete(editingPet.id);
                      onClose();
                    }}
                    accessibilityLabel={`Remove ${editingPet.petName}`}
                  >
                    <Trash2 size={17} color={COLORS.rust} />
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={styles.iconBtn}
                  onPress={onClose}
                  accessibilityLabel="Close form"
                >
                  <X size={20} color={COLORS.inkMuted} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Form Body */}
            <ScrollView
              style={{ flexGrow: 0 }}
              contentContainerStyle={styles.bodyContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {/* Name */}
              <View>
                <Text style={styles.label}>Pet name</Text>
                <TextInput
                  style={styles.input}
                  value={petName}
                  onChangeText={setPetName}
                  placeholder="e.g. Bruno"
                  placeholderTextColor={COLORS.inkSubtle}
                />
              </View>

              {/* Species */}
              <View>
                <Text style={styles.label}>Species</Text>
                <View style={styles.grid3}>
                  {SPECIES_LIST.map((s) => {
                    const active = species === s.value;
                    return (
                      <TouchableOpacity
                        key={s.value}
                        onPress={() => setSpecies(s.value)}
                        style={[styles.optionBtn, active && styles.optionBtnActive]}
                      >
                        <Text
                          style={[
                            styles.optionText,
                            active && styles.optionTextActive,
                          ]}
                        >
                          {s.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Breed */}
              <View>
                <Text style={styles.label}>Breed</Text>
                <TextInput
                  style={styles.input}
                  value={breed}
                  onChangeText={setBreed}
                  placeholder="e.g. Labrador Retriever"
                  placeholderTextColor={COLORS.inkSubtle}
                />
              </View>

              {/* Gender + DOB */}
              <View style={styles.twoCol}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Gender</Text>
                  <View style={styles.segmented}>
                    {['male', 'female'].map((g) => {
                      const active = gender === g;
                      return (
                        <TouchableOpacity
                          key={g}
                          onPress={() => setGender(g)}
                          style={[
                            styles.segmentBtn,
                            active && styles.segmentBtnActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.segmentText,
                              active && styles.segmentTextActive,
                            ]}
                          >
                            {g === 'male' ? 'Male' : 'Female'}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Date of birth</Text>
                  <TextInput
                    style={[styles.input, { fontSize: 13 }]}
                    value={dateOfBirth}
                    onChangeText={setDateOfBirth}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={COLORS.inkSubtle}
                  />
                </View>
              </View>

              {/* Age Eligibility Notice */}
              <View
                style={[
                  styles.ageNotice,
                  eligible ? styles.ageNoticeOk : styles.ageNoticeWarn,
                ]}
              >
                {eligible ? (
                  <CheckCircle2 size={16} color={COLORS.forest} />
                ) : (
                  <AlertTriangle size={16} color={COLORS.amberText} />
                )}
                <Text
                  style={[
                    styles.ageNoticeText,
                    { color: eligible ? COLORS.forest : COLORS.amberText },
                  ]}
                >
                  <Text style={{ fontFamily: FONTS.sansSemi }}>Age: {ageLabel}</Text>
                  {' · '}
                  {eligible
                    ? `Meets recommended minimum breeding age (${minMonths}+ months for ${species}s).`
                    : `Under recommended minimum (${minMonths} months for ${species}s). Will save as Not available until eligible.`}
                </Text>
              </View>

              {/* Breeding Availability */}
              {eligible && (
                <View>
                  <Text style={styles.label}>Breeding availability</Text>
                  <View style={styles.grid2}>
                    {STATUS_OPTIONS.map((st) => {
                      const active = breedingStatus === st.value;
                      return (
                        <TouchableOpacity
                          key={st.value}
                          onPress={() => setBreedingStatus(st.value)}
                          style={[
                            styles.optionBtn,
                            styles.halfBtn,
                            active && styles.optionBtnActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.optionText,
                              active && styles.optionTextActive,
                            ]}
                          >
                            {st.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              )}

              {/* Health & Pedigree Switches */}
              <View style={styles.groupCard}>
                <View style={styles.switchRow}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={styles.rowTitle}>Vaccinations up to date</Text>
                    <Text style={styles.rowDesc}>
                      Rabies and annual core boosters current
                    </Text>
                  </View>
                  <Switch
                    value={vaccinationUpToDate}
                    onValueChange={setVaccinationUpToDate}
                    trackColor={{ false: COLORS.switchOff, true: COLORS.forest }}
                    thumbColor={COLORS.white}
                  />
                </View>
                <View style={[styles.switchRow, styles.rowBorder]}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={styles.rowTitle}>Pedigree / KCI registered</Text>
                    <Text style={styles.rowDesc}>
                      Include registry number on profile
                    </Text>
                  </View>
                  <Switch
                    value={pedigreeCertified}
                    onValueChange={setPedigreeCertified}
                    trackColor={{ false: COLORS.switchOff, true: COLORS.forest }}
                    thumbColor={COLORS.white}
                  />
                </View>
                {pedigreeCertified && (
                  <View style={[styles.rowBorder, { padding: 12 }]}>
                    <TextInput
                      style={[styles.input, { backgroundColor: COLORS.canvas, height: 40, fontSize: 12.5 }]}
                      value={registrationNumber}
                      onChangeText={setRegistrationNumber}
                      placeholder="Registration number (e.g. KCI-482910)"
                      placeholderTextColor={COLORS.inkSubtle}
                    />
                  </View>
                )}
              </View>

              {/* Certificate Upload */}
              <View>
                <Text style={styles.label}>Health / vaccination certificate</Text>
                <TouchableOpacity
                  style={styles.uploadBox}
                  onPress={handleUploadPress}
                  activeOpacity={0.75}
                >
                  <View style={styles.uploadLeft}>
                    <Upload size={16} color={COLORS.forest} />
                    <Text style={styles.uploadText} numberOfLines={1}>
                      {certificateFileName || 'Upload vet certificate (JPG, PNG, or PDF)'}
                    </Text>
                  </View>
                  <Text style={styles.uploadAction}>
                    {certificateFileName ? 'Replace' : 'Choose'}
                  </Text>
                </TouchableOpacity>
                <Text style={styles.helperText}>
                  Profiles earn the Verified badge after admin review of uploaded vet docs.
                </Text>
              </View>

              {/* Breeding Terms */}
              <View>
                <Text style={styles.label}>Breeding terms</Text>
                <View style={styles.grid2}>
                  {FEE_TYPES.map((f) => {
                    const active = studFeeType === f.value;
                    return (
                      <TouchableOpacity
                        key={f.value}
                        onPress={() => setStudFeeType(f.value)}
                        style={[
                          styles.optionBtn,
                          styles.halfBtn,
                          active && styles.optionBtnActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.optionText,
                            active && styles.optionTextActive,
                          ]}
                        >
                          {f.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
                {studFeeType === 'fee' && (
                  <TextInput
                    style={[styles.input, { marginTop: 8 }]}
                    keyboardType="numeric"
                    value={studFee}
                    onChangeText={setStudFee}
                    placeholder="Stud fee amount in ₹ (INR)"
                    placeholderTextColor={COLORS.inkSubtle}
                  />
                )}
              </View>

              {/* Notes */}
              <View>
                <Text style={styles.label}>Temperament & notes</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  multiline
                  numberOfLines={2}
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Friendly, indoor raised, health checked..."
                  placeholderTextColor={COLORS.inkSubtle}
                />
              </View>

              {/* Self-Attestation */}
              <TouchableOpacity
                style={styles.checkboxRow}
                onPress={() => setAttested((v) => !v)}
                activeOpacity={0.7}
              >
                <View style={[styles.checkbox, attested && styles.checkboxChecked]}>
                  {attested && <Check size={12} color={COLORS.white} />}
                </View>
                <Text style={styles.checkboxText}>
                  I confirm the date of birth and health details provided for this pet are accurate.
                </Text>
              </TouchableOpacity>
            </ScrollView>

            {/* Footer */}
            <View style={styles.footer}>
              <TouchableOpacity
                style={[styles.cta, !canSave && { opacity: 0.45 }]}
                disabled={!canSave}
                onPress={handleSave}
                activeOpacity={0.85}
              >
                <Text style={styles.ctaText}>
                  {editingPet ? 'Save changes' : 'Save pet profile'}
                </Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.50)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.canvas,
    borderTopLeftRadius: RADII.sheet,
    borderTopRightRadius: RADII.sheet,
    maxHeight: '92%',
    borderTopWidth: 1,
    borderColor: '#E7E0D5',
  },
  handleWrap: {
    paddingTop: 10,
    paddingBottom: 4,
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADII.sheet,
    borderTopRightRadius: RADII.sheet,
    alignItems: 'center',
  },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.switchOff },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E7E0D5',
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontFamily: FONTS.display, fontSize: 18, color: COLORS.ink },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  bodyContent: { padding: 16, gap: 16 },
  label: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.ink, marginBottom: 6 },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    fontFamily: FONTS.sans,
    fontSize: 14,
    color: COLORS.ink,
  },
  textArea: { height: 72, paddingTop: 10, textAlignVertical: 'top' },
  grid3: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  grid2: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  optionBtn: {
    width: '31.5%',
    minHeight: 38,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: '#E7E0D5',
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  halfBtn: { width: '48.8%' },
  optionBtnActive: { backgroundColor: COLORS.forest, borderColor: COLORS.forest },
  optionText: { fontFamily: FONTS.sansMedium, fontSize: 12, color: COLORS.inkSecondary },
  optionTextActive: { color: COLORS.white },
  twoCol: { flexDirection: 'row', gap: 12 },
  segmented: {
    height: 44,
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: RADII.md,
    padding: 4,
    gap: 4,
  },
  segmentBtn: { flex: 1, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  segmentBtnActive: { backgroundColor: COLORS.surface, ...CARD_SHADOW },
  segmentText: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.inkMuted },
  segmentTextActive: { color: COLORS.ink },
  ageNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  ageNoticeOk: { backgroundColor: COLORS.surface, borderColor: '#E7E0D5' },
  ageNoticeWarn: { backgroundColor: COLORS.amberBg, borderColor: COLORS.amberBorder },
  ageNoticeText: { flex: 1, fontFamily: FONTS.sans, fontSize: 12, lineHeight: 17 },
  groupCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: '#E7E0D5',
    overflow: 'hidden',
  },
  switchRow: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowBorder: { borderTopWidth: 1, borderTopColor: '#F0EAE0' },
  rowTitle: { fontFamily: FONTS.sansMedium, fontSize: 13.5, color: COLORS.ink },
  rowDesc: { fontFamily: FONTS.sans, fontSize: 11, color: COLORS.inkSubtle, marginTop: 1 },
  uploadBox: {
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#C9BFAF',
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  uploadLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  uploadText: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkSecondary, flexShrink: 1 },
  uploadAction: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.forest },
  helperText: { fontFamily: FONTS.sans, fontSize: 11, color: COLORS.inkSubtle, marginTop: 5 },
  checkboxRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingBottom: 4 },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: COLORS.hairlineStrong,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: COLORS.forest, borderColor: COLORS.forest },
  checkboxText: { flex: 1, fontFamily: FONTS.sans, fontSize: 12, lineHeight: 17, color: COLORS.inkMuted },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E7E0D5',
    backgroundColor: COLORS.surface,
  },
  cta: {
    height: 48,
    borderRadius: RADII.md,
    backgroundColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { fontFamily: FONTS.sansSemi, fontSize: 14, color: COLORS.white },
});
```

> Example `onPickDocument` with `expo-document-picker`:
> ```js
> import * as DocumentPicker from 'expo-document-picker';
> const pickVetDoc = async () => {
>   const res = await DocumentPicker.getDocumentAsync({ type: ['image/*', 'application/pdf'] });
>   return res.canceled ? null : res.assets[0];
> };
> ```
> Mount inside `MyPetsScreen.jsx`:
> `<PetFormSheet visible={formOpen} editingPet={editingPet} onSave={handleSavePet} onDelete={handleDeletePet} onPickDocument={pickVetDoc} onClose={() => setFormOpen(false)} />`

---

## 13. Edit Profile Modal — `components/EditProfileModal.jsx`

Bottom-sheet modal matching `ProfileScreen.tsx` to update full name (auto-recomputing initials), city, neighborhood, and bio.

```jsx
import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { X } from 'lucide-react-native';
import { COLORS, FONTS, RADII } from '../theme/tokens';

export default function EditProfileModal({ visible, user, onSave, onClose }) {
  const [fullName, setFullName] = useState(user.fullName);
  const [city, setCity] = useState(user.city);
  const [neighborhood, setNeighborhood] = useState(user.neighborhood);
  const [bio, setBio] = useState(user.bio || '');

  useEffect(() => {
    if (!visible) return;
    setFullName(user.fullName);
    setCity(user.city);
    setNeighborhood(user.neighborhood);
    setBio(user.bio || '');
  }, [visible, user]);

  const handleSave = () => {
    const trimmedName = fullName.trim() || user.fullName;
    const parts = trimmedName.split(/\s+/);
    const firstName = parts[0] || trimmedName;
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : trimmedName.slice(0, 2).toUpperCase();

    onSave({
      ...user,
      fullName: trimmedName,
      name: firstName,
      initials,
      city: city.trim() || user.city,
      neighborhood: neighborhood.trim() || user.neighborhood,
      bio: bio.trim(),
    });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.backdrop} onPress={onClose}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.handleWrap}>
              <View style={styles.handle} />
            </View>

            <View style={styles.header}>
              <Text style={styles.title}>Edit profile</Text>
              <TouchableOpacity
                style={styles.iconBtn}
                onPress={onClose}
                accessibilityLabel="Close edit profile"
              >
                <X size={20} color={COLORS.inkMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={{ flexGrow: 0 }}
              contentContainerStyle={styles.bodyContent}
              keyboardShouldPersistTaps="handled"
            >
              <View>
                <Text style={styles.label}>Full name</Text>
                <TextInput
                  style={styles.input}
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Your full name"
                  placeholderTextColor={COLORS.inkSubtle}
                />
              </View>

              <View style={styles.twoCol}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>City</Text>
                  <TextInput
                    style={styles.input}
                    value={city}
                    onChangeText={setCity}
                    placeholder="City"
                    placeholderTextColor={COLORS.inkSubtle}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Neighborhood</Text>
                  <TextInput
                    style={styles.input}
                    value={neighborhood}
                    onChangeText={setNeighborhood}
                    placeholder="Area"
                    placeholderTextColor={COLORS.inkSubtle}
                  />
                </View>
              </View>

              <View>
                <Text style={styles.label}>About you</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  multiline
                  numberOfLines={3}
                  value={bio}
                  onChangeText={setBio}
                  placeholder="Share your experience with your pets..."
                  placeholderTextColor={COLORS.inkSubtle}
                />
              </View>
            </ScrollView>

            <View style={styles.footer}>
              <TouchableOpacity
                style={styles.cta}
                onPress={handleSave}
                activeOpacity={0.85}
              >
                <Text style={styles.ctaText}>Save profile</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: COLORS.backdrop, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.canvas,
    borderTopLeftRadius: RADII.sheet,
    borderTopRightRadius: RADII.sheet,
    maxHeight: '86%',
    borderTopWidth: 1,
    borderColor: '#E7E0D5',
  },
  handleWrap: {
    paddingTop: 10,
    paddingBottom: 4,
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADII.sheet,
    borderTopRightRadius: RADII.sheet,
    alignItems: 'center',
  },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.switchOff },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E7E0D5',
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontFamily: FONTS.display, fontSize: 18, color: COLORS.ink },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  bodyContent: { padding: 16, gap: 16 },
  label: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.ink, marginBottom: 6 },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    fontFamily: FONTS.sans,
    fontSize: 14,
    color: COLORS.ink,
  },
  textArea: { height: 88, paddingTop: 10, textAlignVertical: 'top' },
  twoCol: { flexDirection: 'row', gap: 12 },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E7E0D5',
    backgroundColor: COLORS.surface,
  },
  cta: {
    height: 48,
    borderRadius: RADII.md,
    backgroundColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { fontFamily: FONTS.sansSemi, fontSize: 14, color: COLORS.white },
});
```

> Mount inside `ProfileScreen.jsx`:
> `<EditProfileModal visible={editOpen} user={user} onSave={setUser} onClose={() => setEditOpen(false)} />`

---

## 14. Wiring Your Real Express Backend

| Screen / Modal | Endpoint from `PETMATE_COMPLETE_PLAN` |
|---|---|
| `DiscoverScreen` / `FilterSheet` | `GET /pets/nearby?latitude=...&longitude=...&radius=...&myPetGender=...` |
| `PetDetailSheet` | `POST /match-requests`, `POST /reports` |
| `MyPetsScreen` / `PetFormSheet` | `POST /pets`, `PATCH /pets/:id`, `DELETE /pets/:id` (with `breedingAge.js` eligibility check + Cloudinary cert upload) |
| `RequestsScreen` | `GET /match-requests/inbox`, `GET /match-requests/sent`, `PATCH /match-requests/:id/respond` |
| `ProfileScreen` / `EditProfileModal` | `GET /users/me`, `PATCH /users/me`, Firebase Phone Auth sign-out |

