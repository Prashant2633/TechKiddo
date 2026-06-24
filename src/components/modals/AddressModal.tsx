import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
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
import { useUIStore } from '../../store/useUIStore';

// ─── Types ───────────────────────────────────────────────────────────────────

interface SavedAddress {
  label: string;
  address: string;
  icon: string;
}

// ─── Data ────────────────────────────────────────────────────────────────────

const INITIAL_ADDRESSES: SavedAddress[] = [
  {
    label: 'Home',
    address: '4B, Central Avenue, Sector 12, New Delhi - 110001',
    icon: '🏡',
  },
  {
    label: 'Work',
    address: 'TechHub Office, Cyber City, Gurugram - 122002',
    icon: '🏢',
  },
];

const SCREEN_HEIGHT = Dimensions.get('window').height;
const PANEL_HEIGHT = SCREEN_HEIGHT * 0.65;

// ─── Component ───────────────────────────────────────────────────────────────

export default function AddressModal(): React.JSX.Element | null {
  const addressVisible = useUIStore((s) => s.addressVisible);
  const closeAddress = useUIStore((s) => s.closeAddress);
  const setSelectedAddress = useUIStore((s) => s.setSelectedAddress);

  const [addresses, setAddresses] = useState<SavedAddress[]>(INITIAL_ADDRESSES);
  const [selectedLabel, setSelectedLabel] = useState<string>('Home');

  // Form states
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newAddressText, setNewAddressText] = useState('');
  const [formError, setFormError] = useState('');

  // Slide-up animation value (0 = hidden below screen, 1 = fully visible)
  const slideAnim = useRef(new Animated.Value(0)).current;
  // Backdrop fade
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (addressVisible) {
      setIsAddingNew(false);
      setNewLabel('');
      setNewAddressText('');
      setFormError('');
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 1,
          duration: 320,
          useNativeDriver: false,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 280,
          useNativeDriver: false,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 260,
          useNativeDriver: false,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 220,
          useNativeDriver: false,
        }),
      ]).start();
    }
  }, [addressVisible, slideAnim, fadeAnim]);

  const panelTranslateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [PANEL_HEIGHT, 0],
  });

  const handleConfirm = (): void => {
    const selected = addresses.find((a) => a.label === selectedLabel);
    if (selected) {
      setSelectedAddress(selected.label, selected.address);
    }
    closeAddress();
  };

  const handleAddNew = (): void => {
    setIsAddingNew(true);
    setFormError('');
  };

  const handleSaveAddress = (): void => {
    if (!newLabel.trim()) {
      setFormError('Please enter a label (e.g. Home, Office).');
      return;
    }
    if (!newAddressText.trim()) {
      setFormError('Please enter the complete address.');
      return;
    }

    // Check if label already exists
    if (addresses.some((a) => a.label.toLowerCase() === newLabel.trim().toLowerCase())) {
      setFormError('An address with this label already exists.');
      return;
    }

    const lowerLabel = newLabel.toLowerCase();
    let icon = '📍';
    if (lowerLabel.includes('home')) icon = '🏡';
    else if (lowerLabel.includes('work') || lowerLabel.includes('office')) icon = '🏢';
    else if (lowerLabel.includes('friend') || lowerLabel.includes('parents')) icon = '👪';

    const newAddr: SavedAddress = {
      label: newLabel.trim(),
      address: newAddressText.trim(),
      icon,
    };

    const updated = [...addresses, newAddr];
    setAddresses(updated);
    setSelectedLabel(newAddr.label);
    setIsAddingNew(false);
    setNewLabel('');
    setNewAddressText('');
    setFormError('');
  };

  return (
    <Modal
      visible={addressVisible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={closeAddress}
    >
      <View style={styles.root}>
        {/* Backdrop */}
        <Animated.View
          style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: fadeAnim }]}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={closeAddress} />
        </Animated.View>

        {/* Slide-up Panel */}
        <Animated.View
          style={[
            styles.panel,
            { transform: [{ translateY: panelTranslateY }] },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>
              {isAddingNew ? 'Add New Address' : 'Deliver to'}
            </Text>
            <TouchableOpacity
              onPress={closeAddress}
              accessibilityRole="button"
              accessibilityLabel="Close address modal"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={styles.closeIcon}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Drag Handle */}
          <View style={styles.dragHandle} />

          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {isAddingNew ? (
              <View style={styles.formContainer}>
                {formError ? <Text style={styles.formErrorText}>⚠️ {formError}</Text> : null}

                <Text style={styles.inputLabel}>Address Label</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. Parents, Office, Friends"
                  placeholderTextColor="#9CA3AF"
                  value={newLabel}
                  onChangeText={setNewLabel}
                  maxLength={20}
                />

                <Text style={styles.inputLabel}>Complete Address</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  placeholder="e.g. Flat No, Building Name, Street, Area, City"
                  placeholderTextColor="#9CA3AF"
                  value={newAddressText}
                  onChangeText={setNewAddressText}
                  multiline
                  numberOfLines={3}
                  maxLength={150}
                />

                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleSaveAddress}
                  activeOpacity={0.85}
                >
                  <Text style={styles.saveButtonText}>Save Address</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setIsAddingNew(false)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                {/* Saved Addresses */}
                <Text style={styles.sectionLabel}>Saved Addresses</Text>
                {addresses.map((item) => {
                  const isSelected = selectedLabel === item.label;
                  return (
                    <TouchableOpacity
                      key={item.label}
                      style={[
                        styles.addressRow,
                        isSelected && styles.addressRowSelected,
                      ]}
                      onPress={() => setSelectedLabel(item.label)}
                      activeOpacity={0.75}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: isSelected }}
                    >
                      <Text style={styles.addressIcon}>{item.icon}</Text>
                      <View style={styles.addressTextGroup}>
                        <Text style={styles.addressLabel}>{item.label}</Text>
                        <Text style={styles.addressSubtext}>{item.address}</Text>
                      </View>
                      {isSelected && (
                        <View style={styles.checkmarkContainer}>
                          <Text style={styles.checkmark}>✓</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}

                {/* Add New Address trigger */}
                <TouchableOpacity
                  style={styles.addNewRow}
                  onPress={handleAddNew}
                  activeOpacity={0.75}
                  accessibilityRole="button"
                  accessibilityLabel="Add new address"
                >
                  <View style={styles.addIconCircle}>
                    <Text style={styles.addIconText}>+</Text>
                  </View>
                  <Text style={styles.addNewText}>Add New Address</Text>
                </TouchableOpacity>
              </>
            )}
          </ScrollView>

          {/* Confirm Button */}
          {!isAddingNew && (
            <View style={styles.footer}>
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={handleConfirm}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel="Confirm address"
              >
                <Text style={styles.confirmButtonText}>Confirm Address</Text>
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  panel: {
    height: PANEL_HEIGHT,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
      },
      android: {
        elevation: 10,
      },
      default: {},
    }),
  },
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  closeIcon: {
    fontSize: 18,
    color: '#6B7280',
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginBottom: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: '#FAFAFA',
  },
  addressRowSelected: {
    borderColor: '#1A9E3F',
    backgroundColor: '#F0FDF4',
  },
  addressIcon: {
    fontSize: 28,
    marginRight: 12,
  },
  addressTextGroup: {
    flex: 1,
  },
  addressLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 2,
  },
  addressSubtext: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },
  checkmarkContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#1A9E3F',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  checkmark: {
    fontSize: 13,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  addNewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginBottom: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#D1FAE5',
    borderStyle: 'dashed',
    backgroundColor: '#F9FAFB',
  },
  addIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#D1FAE5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  addIconText: {
    fontSize: 22,
    color: '#1A9E3F',
    fontWeight: '600',
    lineHeight: 26,
  },
  addNewText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A9E3F',
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 28,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    backgroundColor: '#FFFFFF',
  },
  confirmButton: {
    backgroundColor: '#1A9E3F',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#1A9E3F',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 8,
      },
      android: {
        elevation: 5,
      },
      default: {},
    }),
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },

  // Form styles
  formContainer: {
    gap: 12,
    paddingTop: 4,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  textInput: {
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#F9FAFB',
  },
  textArea: {
    height: 70,
    textAlignVertical: 'top',
  },
  saveButton: {
    backgroundColor: '#1A9E3F',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  cancelButton: {
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#4B5563',
    fontSize: 15,
    fontWeight: '700',
  },
  formErrorText: {
    color: '#EF4444',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 4,
  },
});
