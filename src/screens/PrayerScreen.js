import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Share, Alert, RefreshControl } from 'react-native';
import { Text, Card, Button, useTheme, IconButton, Divider, ActivityIndicator } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import PrayerRow from '../components/PrayerRow';
import { LocationService } from '../services/LocationService';
import { PrayerService } from '../services/PrayerService';

const PrayerScreen = () => {
    const theme = useTheme();
    const [loading, setLoading] = useState(true);
    const [prayers, setPrayers] = useState([]);
    const [locationInfo, setLocationInfo] = useState({ city: '...', country: '...' });
    const [completedPrayers, setCompletedPrayers] = useState({});
    const [error, setError] = useState(null);
    const [meta, setMeta] = useState(null);
    const [refreshing, setRefreshing] = useState(false);

    const fetchPrayerData = async () => {
        try {
            setError(null);
            // 1. Get Location
            const loc = await LocationService.getLocation();
            setLocationInfo({ city: loc.city, country: loc.country });

            // 2. Get Prayers
            const data = await PrayerService.getTodayPrayerTimes(loc.latitude, loc.longitude, loc.method);

            // 3. Format Strings "HH:mm (EST)" -> "HH:mm"
            const clean = (t) => t ? t.split(' ')[0] : '';

            const prayerList = [
                { id: 'fajr', name: 'Fajr', time: clean(data.timings.Fajr) },
                { id: 'dhuhr', name: 'Dhuhr', time: clean(data.timings.Dhuhr) },
                { id: 'asr', name: 'Asr', time: clean(data.timings.Asr) },
                { id: 'maghrib', name: 'Maghrib', time: clean(data.timings.Maghrib) },
                { id: 'isha', name: 'Isha', time: clean(data.timings.Isha) },
            ];

            setPrayers(prayerList);
            setMeta(data.meta);

        } catch (e) {
            console.error(e);
            if (e.message === 'PERMISSION_DENIED') {
                Alert.alert("Permission Denied", "We are using default location (Casablanca).");
                // Fallback
                const fallback = LocationService.getFallbackLocation();
                setLocationInfo({ city: fallback.city, country: fallback.country });
                const data = await PrayerService.getTodayPrayerTimes(fallback.latitude, fallback.longitude, fallback.method);

                const clean = (t) => t ? t.split(' ')[0] : '';
                const prayerList = [
                    { id: 'fajr', name: 'Fajr', time: clean(data.timings.Fajr) },
                    { id: 'dhuhr', name: 'Dhuhr', time: clean(data.timings.Dhuhr) },
                    { id: 'asr', name: 'Asr', time: clean(data.timings.Asr) },
                    { id: 'maghrib', name: 'Maghrib', time: clean(data.timings.Maghrib) },
                    { id: 'isha', name: 'Isha', time: clean(data.timings.Isha) },
                ];
                setPrayers(prayerList);
                setMeta(data.meta);
            } else {
                setError("Connection Error. Please check internet.");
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
            const saved = await AsyncStorage.getItem(`prayers_${today}`);
            if (saved) {
                setCompletedPrayers(JSON.parse(saved));
            }
        } catch (e) { console.error(e); }
    };

    const togglePrayer = async (id) => {
        const today = new Date().toDateString();
        const newState = { ...completedPrayers, [id]: !completedPrayers[id] };
        setCompletedPrayers(newState);
        try {
            await AsyncStorage.setItem(`prayers_${today}`, JSON.stringify(newState));
        } catch (e) { console.error(e); }
    };

    const onShareDua = async () => {
        try {
            await Share.share({
                message: 'Iftar Dua: Dhahaba al-zama\'u wabtallat al-\'uruq wa thabata al-ajru in sha Allah.',
            });
        } catch (error) { }
    };

    if (loading && !refreshing) {
        return (
            <View style={[styles.container, styles.center]}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={{ marginTop: 20 }}>Detecting location...</Text>
            </View>
        );
    }

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: theme.colors.background }]}
            contentContainerStyle={{ paddingBottom: 20 }}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text variant="headlineMedium" style={{ color: theme.colors.primary, fontWeight: 'bold' }}>Prayer Times</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <IconButton icon="map-marker" size={16} iconColor="gray" style={{ margin: 0 }} />
                        <Text variant="bodyMedium" style={{ color: 'gray' }}>{locationInfo.city}, {locationInfo.country}</Text>
                    </View>
                    {meta && (
                        <Text variant="labelSmall" style={{ marginLeft: 5, color: 'lightgray' }}>
                            Method: {meta.method.name}
                        </Text>
                    )}
                </View>
            </View>

            {error ? (
                <View style={{ padding: 20 }}>
                    <Text style={{ color: 'red' }}>{error}</Text>
                    <Button onPress={fetchPrayerData}>Retry</Button>
                </View>
            ) : (
                <View style={styles.listContainer}>
                    {prayers.map((prayer) => (
                        <PrayerRow
                            key={prayer.id}
                            name={prayer.name}
                            time={prayer.time}
                            completed={completedPrayers[prayer.id]}
                            onToggle={() => togglePrayer(prayer.id)}
                        />
                    ))}
                </View>
            )}

            <View style={styles.dividerContainer}>
                <Divider />
            </View>

            {/* Dua Section */}
            <View style={styles.section}>
                <Card style={[styles.card, { backgroundColor: theme.colors.primaryContainer }]}>
                    <Card.Title
                        title="Iftar Dua"
                        right={(props) => <IconButton {...props} icon="share-variant" onPress={onShareDua} />}
                    />
                    <Card.Content>
                        <Text variant="titleMedium" style={{ textAlign: 'center', marginBottom: 10, fontFamily: 'serif' }}>
                            ذهب الظمأ وابتلت العروق وثبت الأجر إن شاء الله
                        </Text>
                        <Text variant="bodyMedium" style={{ textAlign: 'center', fontStyle: 'italic', marginBottom: 5 }}>
                            "Dhahaba al-zama'u wabtallat al-'uruq wa thabata al-ajru in sha Allah."
                        </Text>
                        <Text variant="bodySmall" style={{ textAlign: 'center', color: '#555' }}>
                            The thirst is gone, the veins are moistened and the reward is confirmed, if Allah wills.
                        </Text>
                        <Text variant="labelSmall" style={{ textAlign: 'right', marginTop: 10, color: theme.colors.primary }}>
                            Abu Dawud: 2358
                        </Text>
                    </Card.Content>
                </Card>
            </View>

        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 50,
    },
    center: {
        justifyContent: 'center',
        alignItems: 'center'
    },
    header: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    listContainer: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    dividerContainer: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    section: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    card: {
        borderRadius: 15,
    }
});

export default PrayerScreen;
