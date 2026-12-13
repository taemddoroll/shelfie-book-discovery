import {zodResolver} from '@hookform/resolvers/zod';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import React, {useState} from 'react';
import {Controller, useForm} from 'react-hook-form';
import {KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {AppButton} from '../../../components/AppButton';
import {FormField} from '../../../components/FormField';
import {ScreenContainer} from '../../../components/ScreenContainer';
import {useAppDispatch} from '../../../app/hooks';
import {AuthStackParamList} from '../../../app/navigation/types';
import {ColorPalette, spacing, typography, useTheme} from '../../../theme';
import {useLoginMutation} from '../authApi';
import {completeLogin} from '../authSlice';
import {LoginFormValues, loginSchema} from '../validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

// DummyJSON only recognises its own fixed seeded users — anything "created"
// via Register can never actually authenticate there. This one local demo
// account logs in without calling DummyJSON at all, so it still works for a
// demo/offline run without needing a real backend account.
const DEMO_ACCOUNT = {
  username: 'oshadi',
  password: '235071L',
  user: {
    id: -1,
    username: 'oshadi',
    email: 'oshadi@example.com',
    firstName: 'Oshadi',
    lastName: 'Liyanage',
    image: '',
  },
};

export function LoginScreen({navigation}: Props) {
  const dispatch = useAppDispatch();
  const [login, {isLoading}] = useLoginMutation();
  const [serverError, setServerError] = useState<string | null>(null);
  const {colors} = useTheme();
  const styles = createStyles(colors);

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {username: '', password: ''},
  });

  async function onSubmit(values: LoginFormValues) {
    setServerError(null);

    if (values.username === DEMO_ACCOUNT.username && values.password === DEMO_ACCOUNT.password) {
      await dispatch(
        completeLogin({user: DEMO_ACCOUNT.user, token: 'local-demo-token'}),
      ).unwrap();
      return;
    }

    try {
      const {accessToken, refreshToken: _refreshToken, ...user} = await login(values).unwrap();
      await dispatch(completeLogin({user, token: accessToken})).unwrap();
    } catch (err) {
      const status = (err as {status?: unknown} | undefined)?.status;
      if (typeof status === 'number') {
        setServerError('Invalid username or password. Try "emilys" / "emilyspass".');
      } else {
        setServerError('Could not reach the server. Check your internet connection and try again.');
      }
    }
  }

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.brand}>Shelfie</Text>
          <Text style={styles.tagline}>Find your next great read.</Text>

          <Controller
            control={control}
            name="username"
            render={({field: {onChange, onBlur, value}}) => (
              <FormField
                testID="login-username"
                label="Username"
                placeholder="e.g. emilys"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.username?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({field: {onChange, onBlur, value}}) => (
              <FormField
                testID="login-password"
                label="Password"
                placeholder="Your password"
                secure
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
              />
            )}
          />

          {!!serverError && <Text style={styles.serverError}>{serverError}</Text>}

          <AppButton
            testID="login-submit"
            label="Log in"
            onPress={() => handleSubmit(onSubmit)()}
            loading={isLoading}
            style={styles.submitButton}
          />

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>New to Shelfie?</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')} hitSlop={{top: 8, bottom: 8}}>
              <Text style={styles.footerLink}>Create an account</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
    flex: {flex: 1},
    content: {
      flexGrow: 1,
      justifyContent: 'center',
      padding: spacing.lg,
    },
    brand: {
      ...typography.heading,
      fontSize: 34,
      color: colors.primary,
      textAlign: 'center',
    },
    tagline: {
      ...typography.body,
      color: colors.textMuted,
      textAlign: 'center',
      marginTop: spacing.xxs,
      marginBottom: spacing.xl,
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
    footerRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginTop: spacing.lg,
    },
    footerText: {
      ...typography.body,
      color: colors.textMuted,
    },
    footerLink: {
      ...typography.body,
      color: colors.primary,
      fontWeight: '700',
      marginLeft: spacing.xxs,
    },
  });
}
