import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, ScrollView, ImageBackground, Alert, RefreshControl } from 'react-native';
import { Text, Card, Button, useTheme, IconButton, ActivityIndicator } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import PrayerRow from '../components/PrayerRow';
import { LocationService } from '../services/LocationService';
import { PrayerService } from '../services/PrayerService';
import { NotificationService } from '../services/NotificationService';
import { format } from 'date-fns';
import { enUS } from 'date-fns/locale';
import moment from 'moment-hijri';
import 'moment/locale/en-gb';
import { Audio } from 'expo-av';

const PrayerScreen = () => {
    const theme = useTheme();
    const [loading, setLoading] = useState(true);
    const [prayers, setPrayers] = useState([]);
    const [locationInfo, setLocationInfo] = useState({ city: '...', country: '...' });
    const [completedPrayers, setCompletedPrayers] = useState({});
    const [error, setError] = useState(null);
    const [refreshing, setRefreshing] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [sound, setSound] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [playingPrayerId, setPlayingPrayerId] = useState(null);

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Setup Notifications Permission
    useEffect(() => {
        NotificationService.registerForPushNotificationsAsync();
    }, []);

    // Unload sound on unmount
    useEffect(() => {
        return sound
            ? () => {
                console.log('Unloading Sound');
                sound.unloadAsync();
            }
            : undefined;
    }, [sound]);

    const playAdhan = async (prayerId) => {
        // If already playing this prayer, stop it
        if (isPlaying && playingPrayerId === prayerId) {
            console.log('Stopping Sound');
            if (sound) await sound.stopAsync();
            setIsPlaying(false);
            setPlayingPrayerId(null);
            return;
        }

        // If playing another prayer, stop it first
        if (sound) {
            await sound.unloadAsync();
        }

        console.log('Loading Sound');
        try {
            // For web/simulators, ensure asset exists.
            const { sound: newSound } = await Audio.Sound.createAsync(
                require('../../assets/adhan_v1.mp3')
            );
            setSound(newSound);
            setPlayingPrayerId(prayerId);
            setIsPlaying(true);

            console.log('Playing Sound');
            await newSound.playAsync();

            newSound.setOnPlaybackStatusUpdate((status) => {
                if (status.didJustFinish) {
                    setIsPlaying(false);
                    setPlayingPrayerId(null);
                }
            });
        } catch (error) {
            console.error("Audio play error", error);
            Alert.alert("Error", "Could not play audio. Ensure assets/adhan_v1.mp3 exists.");
        }
    };

    const fetchPrayerData = async () => {
        try {
            setError(null);
            const loc = await LocationService.getLocation();
            setLocationInfo({ city: loc.city, country: loc.country });

            const data = await PrayerService.getTodayPrayerTimes(loc.latitude, loc.longitude, loc.method);

            const clean = (t) => t ? t.split(' ')[0] : '';

            const prayerList = [
                { id: 'fajr', name: 'Fajr', time: clean(data.timings.Fajr) },
                { id: 'sunrise', name: 'Sunrise', time: clean(data.timings.Sunrise) },
                { id: 'dhuhr', name: 'Dhuhr', time: clean(data.timings.Dhuhr) },
                { id: 'asr', name: 'Asr', time: clean(data.timings.Asr) },
                { id: 'maghrib', name: 'Maghrib', time: clean(data.timings.Maghrib) },
                { id: 'isha', name: 'Isha', time: clean(data.timings.Isha) },
            ];

            setPrayers(prayerList);

            // Schedule Notifications
            NotificationService.schedulePrayerNotifications(prayerList);

        } catch (e) {
            console.error(e);
            if (e.message === 'PERMISSION_DENIED') {
                // Fallback
                const fallback = LocationService.getFallbackLocation();
                const data = await PrayerService.getTodayPrayerTimes(fallback.latitude, fallback.longitude, fallback.method);
                const clean = (t) => t ? t.split(' ')[0] : '';
                const prayerList = [
                    { id: 'fajr', name: 'Fajr', time: clean(data.timings.Fajr) },
                    { id: 'sunrise', name: 'Sunrise', time: clean(data.timings.Sunrise) },
                    { id: 'dhuhr', name: 'Dhuhr', time: clean(data.timings.Dhuhr) },
                    { id: 'asr', name: 'Asr', time: clean(data.timings.Asr) },
                    { id: 'maghrib', name: 'Maghrib', time: clean(data.timings.Maghrib) },
                    { id: 'isha', name: 'Isha', time: clean(data.timings.Isha) },
                ];
                setPrayers(prayerList);
            } else {
                setError("Connection Error.");
            }
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchPrayerData();
        loadProgress();
    }, []);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchPrayerData();
    }, []);

    const loadProgress = async () => {
        try {
            const today = new Date().toDateString();
            const saved = await AsyncStorage.getItem(`prayers_status_${today}`);
            if (saved) {
                setCompletedPrayers(JSON.parse(saved));
            }
        } catch (e) { console.error(e); }
    };

    // Note: completedPrayers is strictly for tracking if the user "checked" it (done it) 
    // BUT we are repurposing the toggle to be "Audio Play" as per user request flow if they click icon.
    // However, user said "when user click on soud icon it will display" -> implying play sound.
    // The previous code had a checkbox (implicit) logic. 
    // We will keep `completed` logic logic but only if we had a checkbox. 
    // In new UI, we have a speaker icon. We will use that for sound.

    const hijackToggleForSound = (id) => {
        playAdhan(id);
    };

    const hijriDate = moment().format('iD iMMMM iYYYY');
    const gregorianDate = format(currentTime, 'd MMMM yyyy', { locale: enUS });

    if (loading && !refreshing) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    return (
        <View style={{ flex: 1, backgroundColor: '#FAFAFA' }}>
            <ScrollView
                contentContainerStyle={{ paddingBottom: 20 }}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                {/* Hero Header */}
                <ImageBackground
                    source={require('../../assets/mosque_bg.png')}
                    style={styles.header}
                    imageStyle={{ opacity: 0.9 }}
                >
                    <View style={styles.headerContent}>
                        <Text style={styles.timeText}>{format(currentTime, 'HH:mm')}</Text>
                        <Text style={styles.hijriText}>{hijriDate}</Text>
                        <Text style={styles.dateText}>{gregorianDate}</Text>
                    </View>
                </ImageBackground>

                {/* Overlapping Container */}
                <View style={styles.contentContainer}>
                    {error ? (
                        <View style={{ padding: 20, alignItems: 'center' }}>
                            <Text style={{ color: 'red' }}>{error}</Text>
                            <Button onPress={fetchPrayerData}>Retry</Button>
                        </View>
                    ) : (
                        <View>
                            {prayers.map((prayer) => (
                                <PrayerRow
                                    key={prayer.id}
                                    id={prayer.id}
                                    name={prayer.name}
                                    time={prayer.time}
                                    completed={isPlaying && playingPrayerId === prayer.id} // Hack: visual feedback for playing
                                    onToggle={() => hijackToggleForSound(prayer.id)}
                                />
                            ))}
                        </View>
                    )}
                </View>

            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        height: 300,
        justifyContent: 'center',
    },
    headerContent: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    timeText: {
        fontSize: 48,
        fontWeight: 'bold',
        color: 'white',
    },
    hijriText: {
        fontSize: 18,
        color: 'white',
        fontWeight: '500',
    },
    dateText: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.8)',
    },
    contentContainer: {
        backgroundColor: '#F5F2EA',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        marginTop: -40,
        paddingHorizontal: 20,
        paddingTop: 30,
        minHeight: 500,
    },
});

export default PrayerScreen;
