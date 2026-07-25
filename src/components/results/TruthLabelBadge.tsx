import { Badge } from '@/components/ui/Badge';
import { colors } from '@/theme/colors';
import type { TruthLabel } from '@/types/escape';

type Props = {
  label: TruthLabel;
};

export function TruthLabelBadge({ label }: Props) {
  return <Badge label={label} color={colors.truth[label]} />;
}
