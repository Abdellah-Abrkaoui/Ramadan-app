import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ImageBackground, ScrollView, RefreshControl } from 'react-native';
import { Text, Card, Button, IconButton, useTheme, ActivityIndicator } from 'react-native-paper';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import moment from 'moment-hijri';
import 'moment/locale/fr';
import CountdownTimer from '../components/CountdownTimer';
import { LocationService } from '../services/LocationService';
import { PrayerService } from '../services/PrayerService';

moment.locale('fr');

const HomeScreen = () => {
    const theme = useTheme();
    const [currentTime, setCurrentTime] = useState(new Date());
    const [loading, setLoading] = useState(true);
    const [nextPrayer, setNextPrayer] = useState(null);
    const [iftarTime, setIftarTime] = useState('-');
    const [sahurTime, setSahurTime] = useState('-');
    const [city, setCity] = useState('...');

    // Ramadan 2026 starts approx Feb 18, 2026. 
    // Ideally this should be fetched from the API (Calendar Service), but for the countdown widget, a fixed date is often acceptable until confirmed.
    const nextRamadan = new Date('2026-02-18T00:00:00');

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const loc = await LocationService.getLocation();
            setCity(loc.city);

            const timingsWrapper = await PrayerService.getTodayPrayerTimes(loc.latitude, loc.longitude, loc.method);
            const timings = timingsWrapper.timings;

            // Set Sahur/Iftar
            const clean = (t) => t ? t.split(' ')[0] : '-';
            setSahurTime(clean(timings.Imsak));
            setIftarTime(clean(timings.Maghrib));

            // Calculate Next Prayer
            const now = new Date();
            const currentMinutes = now.getHours() * 60 + now.getMinutes();

            const prayers = [
                { name: 'Fajr', time: clean(timings.Fajr) },
                { name: 'Dhuhr', time: clean(timings.Dhuhr) },
                { name: 'Asr', time: clean(timings.Asr) },
                { name: 'Maghrib', time: clean(timings.Maghrib) },
                { name: 'Isha', time: clean(timings.Isha) }
            ];

            let next = null;
            for (const p of prayers) {
                const [h, m] = p.time.split(':').map(Number);
                const pMinutes = h * 60 + m;
                if (pMinutes > currentMinutes) {
                    next = p;
                    break;
                }
            }

            if (!next) {
                // If all passed, next is Fajr tomorrow (logic simplified for display)
                next = { name: 'Fajr', time: prayers[0].time };
            }
            setNextPrayer(next);

        } catch (e) {
            console.error("Home Data Error", e);
        } finally {
            setLoading(false);
        }
    };

    const hijriDate = moment().format('iD iMMMM iYYYY');
    const gregorianDate = format(currentTime, 'EEEE d MMMM yyyy', { locale: fr });

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: theme.colors.background }]}
            contentContainerStyle={{ paddingBottom: 20 }}
            refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchData} />}
        >
            {/* Hero Section */}
            <ImageBackground
                source={require('../../assets/mosque_bg.png')}
                style={styles.hero}
                imageStyle={{ borderBottomLeftRadius: 30, borderBottomRightRadius: 30 }}
            >
                <View style={styles.heroOverlay}>
                    <Text variant="displayMedium" style={styles.timeText}>
                        {format(currentTime, 'HH:mm')}
                    </Text>
                    <Text variant="titleLarge" style={styles.dateText}>
                        {hijriDate}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 5 }}>
                        <IconButton icon="map-marker" size={12} iconColor="#eee" style={{ margin: 0 }} />
                        <Text variant="bodyMedium" style={{ color: '#eee' }}>{city}</Text>
                    </View>
                    <Text variant="bodyMedium" style={styles.gregorianText}>
                        {gregorianDate}
                    </Text>

                    {nextPrayer && (
                        <View style={styles.nextPrayerBadge}>
                            <Text style={{ color: '#004d00', fontWeight: 'bold' }}>
                                Prochaine: {nextPrayer.name} à {nextPrayer.time}
                            </Text>
                        </View>
                    )}
                </View>
            </ImageBackground>

            {/* Countdown Section */}
            <View style={styles.section}>
                <Text variant="titleMedium" style={{ textAlign: 'center', marginBottom: 10, color: theme.colors.primary }}>
                    Compte à rebours jusqu'au Ramadan
                </Text>
                <Card style={styles.card}>
                    <Card.Content>
                        <CountdownTimer targetDate={nextRamadan} />
                    </Card.Content>
                </Card>
            </View>

            {/* Prayer Times Preview / Iftar Sahur */}
            <View style={styles.row}>
                <Card style={[styles.timeCard, { marginRight: 8 }]}>
                    <Card.Content style={styles.cardContent}>
                        <IconButton icon="food-apple-outline" size={30} iconColor={theme.colors.primary} />
                        <Text variant="titleMedium">Sahur (Imsak)</Text>
                        <Text variant="headlineSmall">{sahurTime}</Text>
                    </Card.Content>
                </Card>
                <Card style={[styles.timeCard, { marginLeft: 8 }]}>
                    <Card.Content style={styles.cardContent}>
                        <IconButton icon="weather-sunset" size={30} iconColor={theme.colors.primary} />
                        <Text variant="titleMedium">Iftar (Maghrib)</Text>
                        <Text variant="headlineSmall">{iftarTime}</Text>
                    </Card.Content>
                </Card>
            </View>

            {/* Daily Dua Teaser */}
            <View style={styles.section}>
                <Card style={[styles.card, { backgroundColor: theme.colors.primaryContainer }]}>
                    <Card.Title title="Dua du jour" subtitle="Invocation recommandée" left={(props) => <IconButton {...props} icon="book-open-page-variant" />} />
                    <Card.Content>
                        <Text variant="bodyLarge" style={{ fontStyle: 'italic', textAlign: 'center', marginVertical: 10 }}>
                            "Dhahaba al-zama'u wabtallat al-'uruq wa thabata al-ajru in sha Allah."
                        </Text>
                        <Text variant="bodyMedium" style={{ textAlign: 'center' }}>
                            La soif est partie, les veines sont humidifiées et la récompense est assurée si Allah le veut.
                        </Text>
                    </Card.Content>
                    <Card.Actions style={{ justifyContent: 'flex-end' }}>
                        <Button textColor={theme.colors.primary}>Voir plus</Button>
                    </Card.Actions>
                </Card>
            </View>

        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    hero: {
        height: 350, // Increased height for extra info
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    heroOverlay: {
        backgroundColor: 'rgba(0,0,0,0.3)',
        padding: 20,
        borderRadius: 20,
        alignItems: 'center',
        width: '90%',
    },
    timeText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    dateText: {
        color: '#fff',
        marginTop: 5,
    },
    gregorianText: {
        color: '#eee',
        marginTop: 2,
    },
    nextPrayerBadge: {
        backgroundColor: 'rgba(255,255,255,0.9)',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
        marginTop: 15,
    },
    section: {
        paddingHorizontal: 16,
        marginBottom: 20,
    },
    card: {
        borderRadius: 15,
        elevation: 2,
    },
    row: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        marginBottom: 20,
    },
    timeCard: {
        flex: 1,
        borderRadius: 15,
        elevation: 2,
    },
    cardContent: {
        alignItems: 'center',
        paddingVertical: 10,
    },
});

export default HomeScreen;
