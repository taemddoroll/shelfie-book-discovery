import {zodResolver} from '@hookform/resolvers/zod';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import React, {useState} from 'react';
import {Controller, useForm} from 'react-hook-form';
import {KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity} from 'react-native';
import {AppButton} from '../../../components/AppButton';
import {FormField} from '../../../components/FormField';
import {Icon} from '../../../components/Icon';
import {ScreenContainer} from '../../../components/ScreenContainer';
import {AuthStackParamList} from '../../../app/navigation/types';
import {ColorPalette, spacing, typography, useTheme} from '../../../theme';
import {useRegisterMutation} from '../authApi';
import {RegisterFormValues, registerSchema} from '../validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({navigation}: Props) {
  const [registerUser, {isLoading}] = useRegisterMutation();
  const [serverError, setServerError] = useState<string | null>(null);
  const {colors} = useTheme();
  const styles = createStyles(colors);

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {firstName: '', lastName: '', username: '', email: '', password: '', confirmPassword: ''},
  });

  async function onSubmit(values: RegisterFormValues) {
    setServerError(null);
    try {
      // DummyJSON only recognises a fixed set of auth users, so a brand-new
      // account can't actually log in afterwards — /users/add simulates
      // registration, then we send the user to Login per the brief.
      await registerUser({
        firstName: values.firstName,
        lastName: values.lastName,
        username: values.username,
        email: values.email,
        password: values.password,
      }).unwrap();
      navigation.replace('Login');
    } catch {
      setServerError('Registration failed. Please try again.');
    }
  }

  return (
    <ScreenContainer>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
            <Icon name="arrow-left" size={22} color={colors.text} />
          </TouchableOpacity>

          <Text style={styles.title}>Create your account</Text>
          <Text style={styles.subtitle}>
            This creates a demo user via DummyJSON. Log in afterwards with a seeded account
            such as &quot;emilys&quot;.
          </Text>

          <Controller
            control={control}
            name="firstName"
            render={({field: {onChange, onBlur, value}}) => (
              <FormField
                testID="register-firstName"
                label="First name"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.firstName?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="lastName"
            render={({field: {onChange, onBlur, value}}) => (
              <FormField
                testID="register-lastName"
                label="Last name"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.lastName?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="username"
            render={({field: {onChange, onBlur, value}}) => (
              <FormField
                testID="register-username"
                label="Username"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.username?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="email"
            render={({field: {onChange, onBlur, value}}) => (
              <FormField
                testID="register-email"
                label="Email"
                keyboardType="email-address"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.email?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="password"
            render={({field: {onChange, onBlur, value}}) => (
              <FormField
                testID="register-password"
                label="Password"
                secure
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="confirmPassword"
            render={({field: {onChange, onBlur, value}}) => (
              <FormField
                testID="register-confirmPassword"
                label="Confirm password"
                secure
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.confirmPassword?.message}
              />
            )}
          />

          {!!serverError && <Text style={styles.serverError}>{serverError}</Text>}

          <AppButton
            testID="register-submit"
            label="Create account"
            onPress={() => handleSubmit(onSubmit)()}
            loading={isLoading}
            style={styles.submitButton}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
    flex: {flex: 1},
    content: {
      padding: spacing.lg,
    },
    backButton: {
      width: 44,
      height: 44,
      justifyContent: 'center',
      marginBottom: spacing.sm,
    },
    title: {
      ...typography.heading,
      color: colors.text,
    },
    subtitle: {
      ...typography.body,
      color: colors.textMuted,
      marginTop: spacing.xxs,
      marginBottom: spacing.lg,
    },
    serverError: {
      ...typography.caption,
      color: colors.error,
      marginBottom: spacing.sm,
      textAlign: 'center',
    },
    submitButton: {
      marginTop: spacing.sm,
    },
  });
}
