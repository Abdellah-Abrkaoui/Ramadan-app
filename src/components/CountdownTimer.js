import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Surface } from 'react-native-paper';
import { differenceInSeconds } from 'date-fns';

const CountdownTimer = ({ targetDate }) => {
    const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date();
            const diff = differenceInSeconds(targetDate, now);

            if (diff <= 0) {
                clearInterval(interval);
                setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
            } else {
                const days = Math.floor(diff / (3600 * 24));
                const hours = Math.floor((diff % (3600 * 24)) / 3600);
                const minutes = Math.floor((diff % 3600) / 60);
                const seconds = diff % 60;
                setTimeLeft({ days, hours, minutes, seconds });
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [targetDate]);

    return (
        <View style={styles.container}>
            <TimeBox value={timeLeft.days} label="Jours" />
            <TimeBox value={timeLeft.hours} label="Heures" />
            <TimeBox value={timeLeft.minutes} label="Minutes" />
            <TimeBox value={timeLeft.seconds} label="Secondes" />
        </View>
    );
};

const TimeBox = ({ value, label }) => (
    <View style={styles.boxContainer}>
        <Surface style={styles.box} elevation={2}>
            <Text variant="headlineMedium" style={styles.value}>{value.toString().padStart(2, '0')}</Text>
        </Surface>
        <Text variant="labelSmall" style={styles.label}>{label}</Text>
    </View>
);

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '100%',
        paddingHorizontal: 16,
        marginVertical: 20,
    },
    boxContainer: {
        alignItems: 'center',
    },
    box: {
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 10,
        minWidth: 60,
        alignItems: 'center',
        justifyContent: 'center',
    },
    value: {
        color: '#1B7D2D',
        fontWeight: 'bold',
    },
    label: {
        color: '#fff', // Assuming this is placed on a dark/green background
        marginTop: 4,
    },
});

export default CountdownTimer;
