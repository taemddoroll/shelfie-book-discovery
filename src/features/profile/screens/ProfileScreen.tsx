import * as ImagePicker from 'expo-image-picker';
import React, {useState} from 'react';
import {Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {AppButton} from '../../../components/AppButton';
import {FormField} from '../../../components/FormField';
import {Icon} from '../../../components/Icon';
import {ScreenContainer} from '../../../components/ScreenContainer';
import {ThemeToggleButton} from '../../../components/ThemeToggleButton';
import {useAppDispatch, useAppSelector} from '../../../app/hooks';
import {ColorPalette, radii, spacing, typography, useTheme} from '../../../theme';
import {logout} from '../../auth/authSlice';
import {selectFavouritesList} from '../../favourites/favouritesSlice';
import {selectNotesList} from '../../library/libraryNotesSlice';
import {updateProfileOverride} from '../profileSlice';

export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);
  const override = useAppSelector(state => state.profile);
  const favouritesCount = useAppSelector(selectFavouritesList).length;
  const notesCount = useAppSelector(selectNotesList).length;
  const {colors, mode} = useTheme();
  const styles = createStyles(colors);

  const displayFirstName = override.firstName ?? user?.firstName ?? '';
  const displayLastName = override.lastName ?? user?.lastName ?? '';
  const displayAvatarUri = override.avatarUri ?? user?.image ?? null;
  const fullName = `${displayFirstName} ${displayLastName}`.trim() || 'Guest';

  const [isEditing, setIsEditing] = useState(false);
  const [firstName, setFirstName] = useState(displayFirstName);
  const [lastName, setLastName] = useState(displayLastName);
  const [avatarUri, setAvatarUri] = useState<string | null>(displayAvatarUri);

  function handleStartEdit() {
    setFirstName(displayFirstName);
    setLastName(displayLastName);
    setAvatarUri(displayAvatarUri);
    setIsEditing(true);
  }

  function handleCancelEdit() {
    setIsEditing(false);
  }

  function handleSaveEdit() {
    dispatch(
      updateProfileOverride({
        firstName: firstName.trim() || null,
        lastName: lastName.trim() || null,
        avatarUri,
      }),
    );
    setIsEditing(false);
  }

  async function handlePickAvatar() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Allow photo library access to change your profile picture.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) {
      setAvatarUri(result.assets[0].uri);
    }
  }

  const shownAvatarUri = isEditing ? avatarUri : displayAvatarUri;

  return (
    <ScreenContainer edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <TouchableOpacity
            activeOpacity={isEditing ? 0.7 : 1}
            onPress={isEditing ? handlePickAvatar : undefined}
            accessibilityRole={isEditing ? 'button' : undefined}
            accessibilityLabel={isEditing ? 'Change profile picture' : undefined}
            testID="profile-avatar">
            {shownAvatarUri ? (
              <Image source={{uri: shownAvatarUri}} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <Icon name="user" size={36} color={colors.textMuted} />
              </View>
            )}
            {isEditing && (
              <View style={styles.avatarEditBadge}>
                <Icon name="camera" size={16} color={colors.textInverse} />
              </View>
            )}
          </TouchableOpacity>

          {isEditing ? (
            <View style={styles.nameFields}>
              <FormField
                testID="profile-first-name"
                label="First name"
                value={firstName}
                onChangeText={setFirstName}
                autoCapitalize="words"
              />
              <FormField
                testID="profile-last-name"
                label="Last name"
                value={lastName}
                onChangeText={setLastName}
                autoCapitalize="words"
              />
            </View>
          ) : (
            <>
              <Text style={styles.name}>{fullName}</Text>
              {!!user?.username && <Text style={styles.username}>@{user.username}</Text>}
            </>
          )}
        </View>

        {isEditing ? (
          <View style={styles.editActionsRow}>
            <AppButton
              testID="profile-save"
              label="Save"
              onPress={handleSaveEdit}
              style={styles.saveButton}
            />
            <AppButton
              testID="profile-cancel"
              label="Cancel"
              variant="ghost"
              onPress={handleCancelEdit}
              style={styles.cancelButton}
            />
          </View>
        ) : (
          <AppButton
            testID="profile-edit"
            label="Edit profile"
            variant="secondary"
            onPress={handleStartEdit}
            style={styles.editButton}
          />
        )}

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
      </ScrollView>
    </ScreenContainer>
  );
}

function createStyles(colors: ColorPalette) {
  return StyleSheet.create({
    content: {
      flexGrow: 1,
      padding: spacing.md,
      paddingBottom: spacing.xl,
    },
    header: {
      alignItems: 'center',
      marginTop: spacing.md,
      marginBottom: spacing.md,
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
    avatarEditBadge: {
      position: 'absolute',
      right: 0,
      bottom: 0,
      width: 28,
      height: 28,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primary,
      borderWidth: 2,
      borderColor: colors.background,
    },
    nameFields: {
      width: '100%',
      marginTop: spacing.md,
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
    editButton: {
      marginBottom: spacing.lg,
    },
    editActionsRow: {
      flexDirection: 'row',
      gap: spacing.sm,
      marginBottom: spacing.lg,
    },
    saveButton: {
      flex: 1,
    },
    cancelButton: {
      flex: 1,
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
      marginTop: spacing.md,
    },
  });
}
