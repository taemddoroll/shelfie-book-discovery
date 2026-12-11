import React from 'react';
import Feather from 'react-native-vector-icons/Feather';
import {colors} from '../theme';

type Props = {
  name: string;
  size?: number;
  color?: string;
};

/** Thin wrapper so every icon in the app comes from a single, swappable place. */
export function Icon({name, size = 22, color = colors.text}: Props) {
  return <Feather name={name} size={size} color={color} />;
}
