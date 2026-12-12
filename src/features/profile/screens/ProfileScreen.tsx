import React from 'react';
import {Image, StyleSheet, Text, View} from 'react-native';
import {AppButton} from '../../../components/AppButton';
import {Icon} from '../../../components/Icon';
import {ScreenContainer} from '../../../components/ScreenContainer';
import {ThemeToggleButton} from '../../../components/ThemeToggleButton';
import {useAppDispatch, useAppSelector} from '../../../app/hooks';
import {ColorPalette, radii, spacing, typography, useTheme} from '../../../theme';
import {logout} from '../../auth/authSlice';
import {selectFavouritesList} from '../../favourites/favouritesSlice';
import {selectNotesList} from '../../library/libraryNotesSlice';

export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);
  const favouritesCount = useAppSelector(selectFavouritesList).length;
  const notesCount = useAppSelector(selectNotesList).length;
  const {colors, mode} = useTheme();
  const styles = createStyles(colors);

  const fullName = user ? `${user.firstName} ${user.lastName}`.trim() : 'Guest';

  return (
    <ScreenContainer edges={['top']}>
      <View style={styles.content}>
        <View style={styles.header}>
          {user?.image ? (
            <Image source={{uri: user.image}} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Icon name="user" size={36} color={colors.textMuted} />
            </View>
          )}
          <Text style={styles.name}>{fullName}</Text>
          {!!user?.username && <Text style={styles.username}>@{user.username}</Text>}
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{favouritesCount}</Text>
            <Text style={styles.statLabel}>Favourites</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{notesCount}</Text>
            <Text style={styles.statLabel}>Notes</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.infoRow}>
            <Icon name="mail" size={18} color={colors.textMuted} />
            <Text style={styles.infoText}>{user?.email ?? 'Not available'}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <View style={styles.infoRow}>
            <Icon name={mode === 'dark' ? 'moon' : 'sun'} size={18} color={colors.textMuted} />
            <Text style={styles.infoText}>{mode === 'dark' ? 'Dark mode' : 'Light mode'}</Text>
            <View style={styles.spacer} />
            <ThemeToggleButton />
          </View>
        </View>

        <AppButton
          testID="profile-logout"
          label="Log out"
          variant="secondary"
          onPress={() => dispatch(logout())}
          style={styles.logoutButton}
        />
      </View>
    </ScreenContainer>
  );
}

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
    content: {
      flex: 1,
      padding: spacing.md,
    },
    header: {
      alignItems: 'center',
      marginTop: spacing.md,
      marginBottom: spacing.lg,
    },
    avatar: {
      width: 88,
      height: 88,
      borderRadius: 44,
      backgroundColor: colors.surfaceAlt,
    },
    avatarPlaceholder: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    name: {
      ...typography.heading,
      color: colors.text,
      marginTop: spacing.sm,
    },
    username: {
      ...typography.body,
      color: colors.textMuted,
      marginTop: spacing.xxs,
    },
    statsRow: {
      flexDirection: 'row',
      gap: spacing.sm,
      marginBottom: spacing.lg,
    },
    statCard: {
      flex: 1,
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: radii.md,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: spacing.sm,
    },
    statValue: {
      ...typography.heading,
      color: colors.primary,
    },
    statLabel: {
      ...typography.caption,
      color: colors.textMuted,
      marginTop: spacing.xxs,
    },
    section: {
      marginBottom: spacing.lg,
    },
    sectionTitle: {
      ...typography.subtitle,
      color: colors.text,
      marginBottom: spacing.xs,
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: radii.md,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.sm,
    },
    infoText: {
      ...typography.body,
      color: colors.text,
      marginLeft: spacing.sm,
    },
    spacer: {
      flex: 1,
    },
    logoutButton: {
      marginTop: 'auto',
    },
  });
}
