import { Button } from '@/components/ui/Button';
import { copy } from '@/lib/copy';

type Props = {
  onPress: () => void;
};

export function GetMeOutButton({ onPress }: Props) {
  return (
    <Button
      label={copy.cta}
      onPress={onPress}
      accessibilityHint="Shows places you could still reach today"
    />
  );
}
