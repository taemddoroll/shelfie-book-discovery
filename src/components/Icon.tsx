import React from 'react';
import {Feather} from '@expo/vector-icons';
import {colors} from '../theme';

type Props = {
  name: string;
  size?: number;
  color?: string;
};

/** Thin wrapper so every icon in the app comes from a single, swappable place. */
export function Icon({name, size = 22, color = colors.text}: Props) {
  return <Feather name={name as React.ComponentProps<typeof Feather>['name']} size={size} color={color} />;
}
