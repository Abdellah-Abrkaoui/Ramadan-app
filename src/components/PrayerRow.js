import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Checkbox, useTheme, IconButton } from 'react-native-paper';

// Map icon names to material community icons
const ICONS = {
    fajr: 'weather-sunset-up',     // Dawn
    sunrise: 'weather-sunset',      // Sunrise
    dhuhr: 'weather-sunny',         // Noon
    asr: 'weather-partly-cloudy',   // Afternoon
    maghrib: 'weather-sunset-down', // Sunset
    isha: 'weather-night'           // Night
};

const PrayerRow = ({ id, name, time, completed, onToggle }) => {
    const theme = useTheme();
    const iconName = ICONS[id] || 'clock-outline';

    // Colorful icons matching the reference somewhat
    const getIconColor = (id) => {
        switch (id) {
            case 'fajr': return '#00ACC1';
            case 'sunrise': return '#FFA726';
            case 'dhuhr': return '#FDD835';
            case 'asr': return '#FFA726';
            case 'maghrib': return '#EF5350';
            case 'isha': return '#3F51B5';
            default: return theme.colors.primary;
        }
    };

    return (
        <View style={styles.card}>
            <View style={styles.leftContent}>
                <IconButton
                    icon={iconName}
                    iconColor={getIconColor(id)}
                    size={28}
                    style={{ margin: 0, marginRight: 10 }}
                />
                <Text variant="titleMedium" style={styles.prayerName}>{name}</Text>
            </View>

            <View style={styles.rightContent}>
                <Text variant="titleMedium" style={styles.timeText}>{time}</Text>
                <IconButton
                    icon={completed ? "stop-circle-outline" : "volume-high"}
                    iconColor={completed ? "red" : "gray"}
                    size={24}
                    onPress={onToggle}
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: 'white',
        paddingVertical: 12,
        paddingHorizontal: 15,
        marginVertical: 6,
        borderRadius: 12,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    leftContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    rightContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    prayerName: {
        fontWeight: 'bold',
        fontSize: 16,
    },
    timeText: {
        fontWeight: 'bold',
        fontSize: 16,
        marginRight: 5,
    }
});

export default PrayerRow;
