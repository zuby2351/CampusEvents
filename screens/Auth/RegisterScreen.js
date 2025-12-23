import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { authService } from '../../services/authService';
import { validateEmail, validatePassword } from '../../utils/validation';

const UK_UNIVERSITIES = [
  'University of Oxford',
  'University of Cambridge',
  'Imperial College London',
  'UCL (University College London)',
  'University of Edinburgh',
  'King\'s College London',
  'University of Manchester',
  'University of Bristol',
  'University of Warwick',
  'Other'
];

export default function RegisterScreen({ navigation }) {
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    password: '',
    confirmPassword: '',
    university: UK_UNIVERSITIES[0]
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.displayName.trim()) {
      newErrors.displayName = 'Name is required';
    } else if (formData.displayName.trim().length < 2) {
      newErrors.displayName = 'Name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    } else if (!formData.email.endsWith('.ac.uk')) {
      newErrors.email = 'Please use your university email (.ac.uk)';
    }

    const passwordValidation = validatePassword(formData.password);
    if (!passwordValidation.isValid) {
      newErrors.password = passwordValidation.errors[0];
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.university) {
      newErrors.university = 'Please select your university';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;

    setLoading(true);
    const result = await authService.register(
      formData.email.trim(),
      formData.password,
      formData.displayName.trim(),
      formData.university
    );
    setLoading(false);

    if (result.success) {
      Alert.alert(
        'Success!',
        'Your account has been created',
        [{ text: 'OK' }]
      );
    } else {
      Alert.alert('Registration Failed', result.error);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>
            Join your campus community
          </Text>
        </View>

        <View style={styles.form}>
          <Input
            label="Full Name"
            value={formData.displayName}
            onChangeText={(value) => updateField('displayName', value)}
            placeholder="John Smith"
            icon="person-outline"
            error={errors.displayName}
          />

          <Input
            label="University Email"
            value={formData.email}
            onChangeText={(value) => updateField('email', value)}
            placeholder="your.name@university.ac.uk"
            keyboardType="email-address"
            autoCapitalize="none"
            icon="mail-outline"
            error={errors.email}
          />

          <View style={styles.pickerContainer}>
            <Text style={styles.label}>University</Text>
            <View style={styles.picker}>
              <Picker
                selectedValue={formData.university}
                onValueChange={(value) => updateField('university', value)}
              >
                {UK_UNIVERSITIES.map((uni) => (
                  <Picker.Item key={uni} label={uni} value={uni} />
                ))}
              </Picker>
            </View>
            {errors.university && (
              <Text style={styles.errorText}>{errors.university}</Text>
            )}
          </View>

          <Input
            label="Password"
            value={formData.password}
            onChangeText={(value) => updateField('password', value)}
            placeholder="At least 6 characters"
            secureTextEntry
            icon="lock-closed-outline"
            error={errors.password}
          />

          <Input
            label="Confirm Password"
            value={formData.confirmPassword}
            onChangeText={(value) => updateField('confirmPassword', value)}
            placeholder="Re-enter your password"
            secureTextEntry
            icon="lock-closed-outline"
            error={errors.confirmPassword}
          />

          <Button
            title="Create Account"
            onPress={handleRegister}
            loading={loading}
            style={styles.registerButton}
          />

          <View style={styles.loginPrompt}>
            <Text style={styles.promptText}>Already have an account? </Text>
            <Button
              title="Sign In"
              onPress={() => navigation.navigate('Login')}
              variant="outline"
              style={styles.loginButton}
            />
          </View>
        </View>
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
    flexGrow: 1,
    padding: 24,
  },
  header: {
    marginVertical: 32,
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  form: {
    width: '100%',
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
  errorText: {
    fontSize: 12,
    color: '#ef4444',
    marginTop: 4,
  },
  registerButton: {
    marginTop: 8,
  },
  loginPrompt: {
    marginTop: 24,
    alignItems: 'center',
  },
  promptText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  loginButton: {
    paddingVertical: 10,
  },
});