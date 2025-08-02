import * as Sentry from '@sentry/react-native';
import BackgroundTimer from '@boterop/react-native-background-timer';
import notifee, { AndroidImportance } from '@notifee/react-native';
import { Platform } from 'react-native';

export const DAILY_MS = 24 * 3600 * 1000;
export const MINUTES_MS = 20 * 60 * 1000;

export function scheduleNotificationsTimer() {
  console.log('scheduleNotificationsTimer');
  const now = new Date();
  const diff = now.getTime() + 1 * 30000;
  let notificationtime = new Date(diff);
  // notify at 20:00:00
  /*
  const [hours, minutes, seconds] = NOTIFICATION_TIME.split(':');
  notificationtime.setHours(+hours);
  notificationtime.setMinutes(+minutes);
  notificationtime.setSeconds(+seconds);
  */
  let timeToNotification = 0;
  /*
  if (
    now.getHours() > notificationtime.getHours() ||
    (now.getHours() === notificationtime.getHours() &&
      (now.getMinutes() > notificationtime.getMinutes() ||
        (now.getMinutes() === notificationtime.getMinutes() &&
          now.getSeconds() > notificationtime.getSeconds())))
  ) {
    notificationtime = new Date(notificationtime.getTime() + DAILY_MS);
  }*/
  timeToNotification = notificationtime.getTime() - now.getTime();
  if (process.env.SENTRY === 'true') {
    Sentry.captureMessage(
      notificationtime.toLocaleTimeString() +
        ' ' +
        now.toLocaleTimeString() +
        ' ' +
        timeToNotification / 1000,
    );
  }
  if (Platform.OS === 'ios') BackgroundTimer.start();

  BackgroundTimer.setTimeout(() => {
    if (process.env.SENTRY === 'true') {
      Sentry.captureMessage(
        `notify and set background intervals in ${MINUTES_MS / 1000} seconds`,
      );
    }
    notify();
    //BackgroundTimer.stopBackgroundTimer();
    BackgroundTimer.runBackgroundTimer(async () => {
      notify(true);
    }, MINUTES_MS);
  }, timeToNotification);
}

async function notify(isTask = false) {
  // Display a notification
  const d = new Date().toLocaleString('it-IT', {
    timeStyle: 'medium',
    dateStyle: 'medium',
  });
  if (isTask)
    if (process.env.SENTRY === 'true') {
      Sentry.captureMessage(
        (isTask
          ? 'notify inside runBackgroundTimer: '
          : 'show notification: ') + d,
      );
    }
  await notifee.displayNotification({
    title: 'Notification Sample',
    body: `This is a sample notification at ${d}`,
    android: {
      channelId: 'pocnoty-channel',
      smallIcon: 'ic_launcher', // optional, defaults to 'ic_launcher'.
      // pressAction is needed if you want the notification to open the app when pressed
      pressAction: {
        id: 'default',
      },
      importance: AndroidImportance.HIGH,
      sound: 'default',
    },
    ios: {
      sound: 'default',
    },
  });
}

export async function setupNotifications() {
  const result = await notifee.requestPermission({
    sound: true,
    announcement: false,
    alert: true,
    provisional: true,
  });
  // Create a channel (required for Android)
  await notifee.createChannel({
    id: 'pocnoty-channel',
    name: 'pocnoty-channel',
    importance: AndroidImportance.HIGH,
  });
  return result;
}
