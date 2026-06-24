import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Platform } from 'react-native';
import { useTheme } from '../engine/ThemeContext';
import { handleAction } from '../engine/ActionDispatcher';
import { SDUIAction } from '../types/sdui';

interface EventBookingProps {
  block: {
    id: string;
    title: string;
    subtitle: string;
    price: number;
    imageUrl?: string;
    action?: SDUIAction;
  };
}

export const EventBooking: React.FC<EventBookingProps> = React.memo(({ block }) => {
  const { id, title, subtitle, price, imageUrl, action } = block;
  const { theme } = useTheme();
  
  const [ticketCount, setTicketCount] = useState(1);
  const [isBooked, setIsBooked] = useState(false);

  const handleBook = () => {
    setIsBooked(true);
    if (action) {
      handleAction(action);
    }
  };

  return (
    <View style={[styles.container, { borderColor: theme.primary + '30' }]}>
      <View style={styles.card}>
        {/* Left Side: Illustration / Image */}
        {imageUrl && (
          <View style={styles.imageWrap}>
            <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />
            <View style={[styles.eventBadge, { backgroundColor: theme.primary }]}>
              <Text style={styles.eventBadgeText}>EVENT</Text>
            </View>
          </View>
        )}

        {/* Right Side: Details & Actions */}
        <View style={styles.details}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
          
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Tickets from </Text>
            <Text style={[styles.priceValue, { color: theme.primary }]}>₹{price}</Text>
          </View>

          {isBooked ? (
            <View style={styles.bookedBadge}>
              <Text style={styles.bookedText}>✓ Booked {ticketCount} Ticket{ticketCount > 1 ? 's' : ''}!</Text>
            </View>
          ) : (
            <View style={styles.actionRow}>
              {/* Stepper */}
              <View style={styles.stepper}>
                <TouchableOpacity 
                  onPress={() => setTicketCount(Math.max(1, ticketCount - 1))} 
                  style={styles.stepBtn}
                >
                  <Text style={styles.stepTxt}>−</Text>
                </TouchableOpacity>
                <Text style={styles.qtyText}>{ticketCount}</Text>
                <TouchableOpacity 
                  onPress={() => setTicketCount(ticketCount + 1)} 
                  style={styles.stepBtn}
                >
                  <Text style={styles.stepTxt}>+</Text>
                </TouchableOpacity>
              </View>

              {/* Book Button */}
              <TouchableOpacity
                style={[styles.bookBtn, { backgroundColor: theme.primary }]}
                activeOpacity={0.85}
                onPress={handleBook}
              >
                <Text style={styles.bookBtnText}>Book Now</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 14,
    marginVertical: 8,
    borderRadius: 16,
    borderWidth: 1.5,
    overflow: 'hidden',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10 },
      android: { elevation: 3 },
      default: { boxShadow: '0 4px 10px rgba(0,0,0,0.05)' } as any,
    }),
  },
  card: {
    flexDirection: 'row',
    alignItems: 'stretch',
    minHeight: 130,
  },
  imageWrap: {
    width: 110,
    position: 'relative',
    backgroundColor: '#F3F4F6',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  eventBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  eventBadgeText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  details: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
  },
  subtitle: {
    fontSize: 11,
    color: '#6B7280',
    lineHeight: 14,
    marginTop: 2,
    marginBottom: 6,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  priceLabel: {
    fontSize: 11,
    color: '#6B7280',
  },
  priceValue: {
    fontSize: 15,
    fontWeight: '800',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    height: 32,
    paddingHorizontal: 2,
  },
  stepBtn: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepTxt: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '700',
  },
  qtyText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#111827',
    minWidth: 16,
    textAlign: 'center',
  },
  bookBtn: {
    flex: 1,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  bookedBadge: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
  },
  bookedText: {
    color: '#166534',
    fontSize: 12,
    fontWeight: '700',
  },
});
