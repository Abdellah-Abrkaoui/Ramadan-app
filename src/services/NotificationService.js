import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Configure how notifications should be handled when app is in foreground
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

export const NotificationService = {
    /**
     * Register for push notifications (needed for local too on iOS)
     */
    registerForPushNotificationsAsync: async () => {
        let token;
        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('prayer-channel', {
                name: 'Prayer Times',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#FF231F7C',
            });
        }

        if (Constants.isDevice || true) { // Allow on simulator for dev
            const { status: existingStatus } = await Notifications.getPermissionsAsync();
            let finalStatus = existingStatus;
            if (existingStatus !== 'granted') {
                const { status } = await Notifications.requestPermissionsAsync();
                finalStatus = status;
            }
            if (finalStatus !== 'granted') {
                console.log('Failed to get push token for push notification!');
                return;
            }
        }
    },

    /**
     * Schedule notifications for prayers.
     * @param {Array} prayers - List of prayer objects { id, name, time: "HH:mm" }
     */
    schedulePrayerNotifications: async (prayers) => {
        // Cancel existing to avoid duplicates
        await Notifications.cancelAllScheduledNotificationsAsync();

        const now = new Date();

        for (const prayer of prayers) {
            if (!prayer.time) continue;

            const [hours, minutes] = prayer.time.split(':').map(Number);

            // Create date for today's prayer
            const triggerDate = new Date();
            triggerDate.setHours(hours, minutes, 0, 0);

            // If time passed, schedule for tomorrow? 
            // For simplicity, we just schedule for today if future, logic can be extended.
            // Actually, best practice is to schedule next few days? 
            // Let's stick to "Today's remaining prayers" for MVP to avoid complexity with tomorrows dates logic here.

            if (triggerDate > now) {
                await Notifications.scheduleNotificationAsync({
                    content: {
                        title: "Prayer Time",
                        body: `It is time for ${prayer.name}`,
                        sound: true, // Uses default sound, custom sound requires build config
                        data: { prayerId: prayer.id },
                    },
                    trigger: {
                        date: triggerDate, // Schedule at precise time
                    },
                });
                console.log(`Scheduled ${prayer.name} at ${triggerDate.toLocaleTimeString()}`);
            }
        }
    },

    cancelAll: async () => {
        await Notifications.cancelAllScheduledNotificationsAsync();
    }
};
