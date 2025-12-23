import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { eventService } from '../../services/eventService';
import { validateEventForm } from '../../utils/validation';
import { auth } from '../../config/firebase';

const CATEGORIES = ['Social', 'Academic', 'Sports', 'Cultural', 'Careers'];

export default function CreateEventScreen({ navigation }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    location: '',
    society: '',
    category: CATEGORIES[0],
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const handleCreate = async () => {
    // Convert date string to Date object
    const eventData = {
      ...formData,
      date: new Date(formData.date).toISOString()
    };

    const validation = validateEventForm(eventData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setLoading(true);
    const result = await eventService.createEvent(eventData, auth.currentUser.uid);
    setLoading(false);

    if (result.success) {
      Alert.alert('Success', 'Event created successfully!', [
        { text: 'OK', onPress: () => navigation.navigate('Events') }
      ]);
    } else {
      Alert.alert('Error', result.error);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.header}>Create New Event</Text>

        <Input
          label="Event Title"
          value={formData.title}
          onChangeText={(value) => updateField('title', value)}
          placeholder="Annual Tech Meetup"
          error={errors.title}
        />

        <Input
          label="Description"
          value={formData.description}
          onChangeText={(value) => updateField('description', value)}
          placeholder="Describe your event..."
          multiline
          numberOfLines={4}
          error={errors.description}
        />

        <Input
          label="Date & Time (YYYY-MM-DD HH:MM)"
          value={formData.date}
          onChangeText={(value) => updateField('date', value)}
          placeholder="2024-12-25 18:00"
          error={errors.date}
        />

        <Input
          label="Location"
          value={formData.location}
          onChangeText={(value) => updateField('location', value)}
          placeholder="Engineering Building, Room 301"
          error={errors.location}
        />

        <Input
          label="Society Name"
          value={formData.society}
          onChangeText={(value) => updateField('society', value)}
          placeholder="Tech Society"
          error={errors.society}
        />

        <View style={styles.pickerContainer}>
          <Text style={styles.label}>Category</Text>
          <View style={styles.picker}>
            <Picker
              selectedValue={formData.category}
              onValueChange={(value) => updateField('category', value)}
            >
              {CATEGORIES.map((cat) => (
                <Picker.Item key={cat} label={cat} value={cat} />
              ))}
            </Picker>
          </View>
        </View>

        <Button
          title="Create Event"
          onPress={handleCreate}
          loading={loading}
          style={styles.createButton}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
    color: '#111827',
  },
  pickerContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
  },
  picker: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
  },
  createButton: {
    marginTop: 8,
  },
});