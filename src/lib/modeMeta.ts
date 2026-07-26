import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import type { Mode } from '@/types/escape';

type IoniconName = keyof typeof Ionicons.glyphMap;

export const modeMeta: Record<
  Mode,
  { label: string; icon: IoniconName; color: string }
> = {
  flight: { label: 'Flight', icon: 'airplane', color: colors.mode.flight },
  train: { label: 'Train', icon: 'train', color: colors.mode.train },
  bus: { label: 'Bus', icon: 'bus', color: colors.mode.bus },
  ferry: { label: 'Ferry', icon: 'boat', color: colors.mode.ferry },
  bike: { label: 'Bike', icon: 'bicycle', color: colors.mode.bike },
};
