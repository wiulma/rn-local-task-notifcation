/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import { StyleSheet, Text, View } from 'react-native';
import * as Sentry from '@sentry/react-native';
import { useEffect, useState } from 'react';
import {
  scheduleNotificationsTimer,
  setupNotifications,
} from './NotificationService';

console.log('sentry', process.env.SENTRY_DSN);
console.log('TIMEOUT_NOTIFICATIION', process.env.TIMEOUT_NOTIFICATIION);

function App() {
  const [status, setStatus] = useState<string>('setup...');

  useEffect(() => {
    setTimeout(boot, 2000);
  }, []);

  function boot() {
    if (process.env.SENTRY === 'true') {
      Sentry.init({
        dsn: process.env.SENTRY_DSN,

        // Adds more context data to events (IP address, cookies, user, etc.)
        // For more information, visit: https://docs.sentry.io/platforms/react-native/data-management/data-collected/
        sendDefaultPii: true,

        // Configure Session Replay
        replaysSessionSampleRate: 0.1,
        replaysOnErrorSampleRate: 1,
        integrations: [Sentry.mobileReplayIntegration()],

        // uncomment the line below to enable Spotlight (https://spotlightjs.com)
        // spotlight: __DEV__,
      });
    }
    setStatus('setup notification in progress...');
    setupNotifications()
      .then(() => {
        setStatus('scheduleNotificationsTimer in progress...');
        scheduleNotificationsTimer();
        setTimeout(() => setStatus('notification started!'), 1000);
      })
      .catch((err: Error) => {
        setStatus('Error setup notifications:' + err.message);
      });
  }

  return (
    <View style={styles.container}>
      <Text style={styles.textTitle}>Notification test</Text>
      <Text style={styles.text}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFF',
  },
  text: {
    fontSize: 20,
    color: '#000',
  },
  textTitle: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#000',
  },
});

export default Sentry.wrap(App);
