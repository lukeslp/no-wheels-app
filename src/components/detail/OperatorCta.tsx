import { Linking, Alert } from 'react-native';
import { Button } from '@/components/ui/Button';

type Props = {
  operatorName: string;
  url?: string;
};

export function OperatorCta({ operatorName, url }: Props) {
  const label = `Check ${operatorName}`;

  return (
    <Button
      label={label}
      variant="outline"
      onPress={async () => {
        if (!url) {
          Alert.alert('No link yet', `Look up ${operatorName} directly.`);
          return;
        }
        const can = await Linking.canOpenURL(url);
        if (!can) {
          Alert.alert('Could not open link', url);
          return;
        }
        await Linking.openURL(url);
      }}
    />
  );
}
