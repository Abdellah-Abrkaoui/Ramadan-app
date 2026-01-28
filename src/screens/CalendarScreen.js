import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, ActivityIndicator, ImageBackground } from 'react-native';
import { Text, Card, Button, useTheme, IconButton } from 'react-native-paper';
import { LocationService } from '../services/LocationService';
import { PrayerService } from '../services/PrayerService';
import CalendarTable from '../components/CalendarTable';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

const CalendarScreen = () => {
    const theme = useTheme();
    const [loading, setLoading] = useState(true);
    const [ramadanData, setRamadanData] = useState([]);
    const [fetchError, setFetchError] = useState(null);

    useEffect(() => {
        loadRamadanData();
    }, []);

    const loadRamadanData = async () => {
        try {
            setLoading(true);
            setFetchError(null);
            const loc = await LocationService.getLocation();

            // Year 1447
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
                setFetchError("Unable to load calendar.");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!ramadanData || ramadanData.length === 0) {
            Alert.alert("Error", "No data to export.");
            return;
        }

        try {
            const htmlContent = `
                <html>
                <head>
                    <style>
                        table { width: 100%; border-collapse: collapse; font-family: Arial, sans-serif; }
                        th, td { border: 1px solid #ddd; padding: 8px; text-align: center; }
                        th { background-color: #1B7D2D; color: white; }
                        tr:nth-child(even) { background-color: #f2f2f2; }
                        h1 { text-align: center; color: #1B7D2D; }
                    </style>
                </head>
                <body>
                    <h1>Ramadan 1447 / 2026 Calendar</h1>
                    <table>
                        <tr>
                            <th>Day</th>
                            <th>Date</th>
                            <th>Sahur</th>
                            <th>Fajr</th>
                            <th>Dhuhr</th>
                            <th>Asr</th>
                            <th>Maghrib</th>
                            <th>Isha</th>
                        </tr>
                        ${ramadanData.map(day => `
                            <tr>
                                <td>${day.hijri.day}</td>
                                <td>${day.gregorian.day}/${day.gregorian.month.number}</td>
                                <td>${day.timings.Imsak.split(' ')[0]}</td>
                                <td>${day.timings.Fajr.split(' ')[0]}</td>
                                <td>${day.timings.Dhuhr.split(' ')[0]}</td>
                                <td>${day.timings.Asr.split(' ')[0]}</td>
                                <td><strong>${day.timings.Maghrib.split(' ')[0]}</strong></td>
                                <td>${day.timings.Isha.split(' ')[0]}</td>
                            </tr>
                        `).join('')}
                    </table>
                </body>
                </html>
            `;

            const { uri } = await Print.printToFileAsync({ html: htmlContent });
            await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
        } catch (error) {
            Alert.alert("Error", "Failed to generate PDF");
            console.error(error);
        }
    };

    return (
        <ScrollView style={[styles.container, { backgroundColor: '#fff' }]}>
            {/* Header Image Area */}
            <ImageBackground
                source={require('../../assets/mosque_bg.png')}
                style={styles.headerImage}
                imageStyle={{ opacity: 0.9 }}
            >
                <View style={styles.overlay}>
                    <Text variant="headlineMedium" style={{ color: 'white', fontWeight: 'bold' }}>Ramadan Calendar</Text>
                    <Button
                        mode="contained"
                        onPress={handleSave}
                        icon="share-variant"
                        buttonColor="rgba(255,255,255,0.2)"
                        textColor="white"
                        compact
                        style={{ alignSelf: 'center', marginTop: 10 }}
                    >
                        Export PDF
                    </Button>
                </View>
            </ImageBackground>

            <View style={{ flex: 1, backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, marginTop: -20, paddingTop: 10 }}>
                {loading ? (
                    <View style={{ padding: 40, alignItems: 'center' }}>
                        <ActivityIndicator size="large" color={theme.colors.primary} />
                        <Text style={{ marginTop: 10 }}>Calculating schedule...</Text>
                    </View>
                ) : fetchError ? (
                    <View style={{ padding: 20, alignItems: 'center' }}>
                        <Text style={{ color: 'red' }}>{fetchError}</Text>
                        <Button onPress={loadRamadanData}>Retry</Button>
                    </View>
                ) : (
                    <CalendarTable data={ramadanData} />
                )}
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    headerImage: {
        height: 200,
        justifyContent: 'center',
        alignItems: 'center',
    },
    overlay: {
        backgroundColor: 'rgba(0,0,0,0.4)',
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    }
});

export default CalendarScreen;
