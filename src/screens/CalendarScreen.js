import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Text, Card, Button, useTheme, SegmentedButtons } from 'react-native-paper';
import { LocationService } from '../services/LocationService';
import { PrayerService } from '../services/PrayerService';
import CalendarTable from '../components/CalendarTable';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const CalendarScreen = () => {
    const theme = useTheme();
    const [viewMode, setViewMode] = useState('table'); // 'table' or 'wallpapers'
    const [loading, setLoading] = useState(true);
    const [ramadanData, setRamadanData] = useState([]);
    const [fetchError, setFetchError] = useState(null);

    useEffect(() => {
        if (viewMode === 'table') {
            loadRamadanData();
        }
    }, [viewMode]);

    const loadRamadanData = async () => {
        try {
            setLoading(true);
            setFetchError(null);
            // 1. Get Location
            const loc = await LocationService.getLocation();

            // 2. Fetch Ramadan Table (For next Ramadan, Year 1447)
            const data = await PrayerService.getRamadanCalendar(loc.latitude, loc.longitude, loc.method, 1447);

            setRamadanData(data);
        } catch (e) {
            console.error("Calendar Load Error", e);
            if (e.message === 'PERMISSION_DENIED') {
                // Fallback
                const fallback = LocationService.getFallbackLocation();
                const data = await PrayerService.getRamadanCalendar(fallback.latitude, fallback.longitude, fallback.method, 1447);
                setRamadanData(data);
            } else {
                setFetchError("Impossible de charger le calendrier.");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleSave = () => {
        Alert.alert("Info", "Fonctionnalité d'exportation PDF/Image à venir.");
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <View style={styles.header}>
                <Text variant="headlineMedium" style={{ color: theme.colors.primary, fontWeight: 'bold' }}>Calendrier Ramadan</Text>
                <Text variant="bodyMedium">1447 (2026)</Text>
            </View>

            <View style={{ paddingHorizontal: 20, marginBottom: 10 }}>
                <SegmentedButtons
                    value={viewMode}
                    onValueChange={setViewMode}
                    buttons={[
                        {
                            value: 'table',
                            label: 'Horaires',
                            icon: 'table'
                        },
                        {
                            value: 'wallpapers',
                            label: 'Fonds d\'écran',
                            icon: 'image'
                        },
                    ]}
                />
            </View>

            {viewMode === 'table' ? (
                <View style={{ flex: 1 }}>
                    {loading ? (
                        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                            <ActivityIndicator size="large" color={theme.colors.primary} />
                            <Text style={{ marginTop: 10 }}>Calcul des horaires...</Text>
                        </View>
                    ) : fetchError ? (
                        <View style={{ padding: 20, alignItems: 'center' }}>
                            <Text style={{ color: 'red' }}>{fetchError}</Text>
                            <Button onPress={loadRamadanData}>Réessayer</Button>
                        </View>
                    ) : (
                        <>
                            <View style={{ padding: 10, alignItems: 'center' }}>
                                <Text style={{ fontStyle: 'italic', color: 'gray', fontSize: 12 }}>
                                    Horaires calculés pour la localisation GPS / Ville
                                </Text>
                            </View>
                            <CalendarTable data={ramadanData} />
                            <View style={{ padding: 10 }}>
                                <Button mode="contained" onPress={handleSave} icon="download">
                                    Télécharger le calendrier
                                </Button>
                            </View>
                        </>
                    )}
                </View>
            ) : (
                <WallpapersView handleSave={handleSave} />
            )}
        </View>
    );
};

// Extracted Wallpapers View (previous content)
const WallpapersView = ({ handleSave }) => {
    // ... Reusing previous wallpaper grid code essentially
    const WALLPAPERS = [
        { id: 1, source: require('../../assets/mosque_bg.png') },
        { id: 2, source: require('../../assets/wallpaper1.png') },
        { id: 3, source: require('../../assets/mosque_bg.png') },
        { id: 4, source: require('../../assets/wallpaper1.png') },
    ];

    return (
        <ScrollView contentContainerStyle={styles.wallpaperGrid}>
            {WALLPAPERS.map((wp, index) => (
                <Card key={index} style={styles.wallpaperItem} onPress={() => Alert.alert("Succès", "Fond d'écran enregistré !")}>
                    <Card.Cover source={wp.source} style={styles.wallpaperImage} />
                </Card>
            ))}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 50,
    },
    header: {
        paddingHorizontal: 20,
        marginBottom: 15,
    },
    wallpaperGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 10,
        paddingBottom: 20,
    },
    wallpaperItem: {
        width: '46%',
        margin: '2%',
        aspectRatio: 9 / 16,
    },
    wallpaperImage: {
        flex: 1
    },
});

export default CalendarScreen;
