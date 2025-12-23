import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  Alert,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import Button from '../../components/Button';
import { eventService } from '../../services/eventService';
import { auth } from '../../config/firebase';

export default function EventDetailsScreen({ route, navigation }) {
  const { eventId } = route.params;
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAttending, setIsAttending] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadEvent();
  }, [eventId]);

  const loadEvent = async () => {
    const result = await eventService.getEvent(eventId);
    if (result.success) {
      setEvent(result.event);
      setIsAttending(result.event.attendees?.includes(auth.currentUser?.uid));
    } else {
      Alert.alert('Error', result.error);
      navigation.goBack();
    }
    setLoading(false);
  };

  const handleAttendToggle = async () => {
    setActionLoading(true);
    
    const result = isAttending
      ? await eventService.unattendEvent(eventId, auth.currentUser.uid)
      : await eventService.attendEvent(eventId, auth.currentUser.uid);

    if (result.success) {
      setIsAttending(!isAttending);
      await loadEvent(); // Refresh to get updated count
    } else {
      Alert.alert('Error', result.error);
    }
    
    setActionLoading(false);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  const formattedDate = format(new Date(event.date), 'EEEE, MMMM dd, yyyy');
  const formattedTime = format(new Date(event.date), 'h:mm a');

  return (
    <ScrollView style={styles.container}>
      {event.imageUrl && (
        <Image source={{ uri: event.imageUrl }} style={styles.heroImage} />
      )}

      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.badges}>
            <View style={styles.societyBadge}>
              <Text style={styles.societyText}>{event.society}</Text>
            </View>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{event.category}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.title}>{event.title}</Text>
        
        <View style={styles.attendanceInfo}>
          <Ionicons name="people" size={20} color="#6366f1" />
          <Text style={styles.attendanceText}>
            {event.attendeeCount} {event.attendeeCount === 1 ? 'person' : 'people'} attending
          </Text>
        </View>

        <View style={styles.detailsSection}>
          <View style={styles.detailRow}>
            <Ionicons name="calendar" size={24} color="#6366f1" />
            <View style={styles.detailText}>
              <Text style={styles.detailLabel}>Date</Text>
              <Text style={styles.detailValue}>{formattedDate}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="time" size={24} color="#6366f1" />
            <View style={styles.detailText}>
              <Text style={styles.detailLabel}>Time</Text>
              <Text style={styles.detailValue}>{formattedTime}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="location" size={24} color="#6366f1" />
            <View style={styles.detailText}>
              <Text style={styles.detailLabel}>Location</Text>
              <Text style={styles.detailValue}>{event.location}</Text>
            </View>
          </View>
        </View>

        <View style={styles.descriptionSection}>
          <Text style={styles.sectionTitle}>About This Event</Text>
          <Text style={styles.description}>{event.description}</Text>
        </View>

        {event.additionalInfo && (
          <View style={styles.infoSection}>
            <Text style={styles.sectionTitle}>Additional Information</Text>
            <Text style={styles.infoText}>{event.additionalInfo}</Text>
          </View>
        )}

        <View style={styles.actionSection}>
          <Button
            title={isAttending ? 'Cancel Attendance' : 'Attend Event'}
            onPress={handleAttendToggle}
            variant={isAttending ? 'outline' : 'primary'}
            loading={actionLoading}
            icon={
              <Ionicons
                name={isAttending ? 'checkmark-circle' : 'add-circle-outline'}
                size={20}
                color={isAttending ? '#6366f1' : '#fff'}
              />
            }
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroImage: {
    width: '100%',
    height: 250,
    resizeMode: 'cover',
  },
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 12,
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
  },
  societyBadge: {
    backgroundColor: '#eef2ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  societyText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6366f1',
    textTransform: 'uppercase',
  },
  categoryBadge: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
    lineHeight: 36,
  },
  attendanceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#eef2ff',
    borderRadius: 8,
    marginBottom: 24,
  },
  attendanceText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6366f1',
  },
  detailsSection: {
    gap: 16,
    marginBottom: 24,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  detailText: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  descriptionSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    lineHeight: 24,
    color: '#374151',
  },
  infoSection: {
    marginBottom: 24,
    padding: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 22,
    color: '#6b7280',
  },
  actionSection: {
    marginTop: 8,
    marginBottom: 32,
  },
});