// A yes/no question before something that cannot be undone: the system dialog on the phone, the browser's in the web build.
import { Alert, Platform } from 'react-native';

/** Ask before something that cannot be undone. Resolves true when the member agrees. */
export function confirm(title: string, body: string, yes: string, no: string, danger = false): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(globalThis.confirm(`${title}\n\n${body}`));
  return new Promise((ok) => Alert.alert(title, body, [{ text: no, style: 'cancel', onPress: () => ok(false) }, { text: yes, style: danger ? 'destructive' : 'default', onPress: () => ok(true) }], { cancelable: true, onDismiss: () => ok(false) }));
}
