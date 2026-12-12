import React from 'react';
import {ActivityIndicator, StyleSheet, Text, View} from 'react-native';
import {Icon} from './Icon';
import {AppButton} from './AppButton';
import {ColorPalette, spacing, typography, useTheme} from '../theme';

export function LoadingView({label = 'Loading…'}: {label?: string}) {
  const {colors} = useTheme();
  const styles = createStyles(colors);
  return (
    <View style={styles.center} testID="loading-view">
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

export function ErrorView({
  message = 'Something went wrong.',
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  const {colors} = useTheme();
  const styles = createStyles(colors);
  return (
    <View style={styles.center} testID="error-view">
      <Icon name="alert-triangle" size={36} color={colors.error} />
      <Text style={styles.title}>Couldn&apos;t load this</Text>
      <Text style={styles.muted}>{message}</Text>
      {onRetry && (
        <AppButton label="Retry" onPress={onRetry} variant="secondary" style={styles.retryButton} />
      )}
    </View>
  );
}

export function EmptyView({
  icon = 'inbox',
  title = 'Nothing here yet',
  message,
}: {
  icon?: string;
  title?: string;
  message?: string;
}) {
  const {colors} = useTheme();
  const styles = createStyles(colors);
  return (
    <View style={styles.center} testID="empty-view">
      <Icon name={icon} size={36} color={colors.textMuted} />
      <Text style={styles.title}>{title}</Text>
      {!!message && <Text style={styles.muted}>{message}</Text>}
    </View>
  );
}

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.xl,
    },
    title: {
      ...typography.title,
      color: colors.text,
      marginTop: spacing.sm,
      textAlign: 'center',
    },
    muted: {
      ...typography.body,
      color: colors.textMuted,
      marginTop: spacing.xs,
      textAlign: 'center',
    },
    retryButton: {
      marginTop: spacing.lg,
      minWidth: 140,
    },
  });
}
