import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { DataTable, Text, useTheme } from 'react-native-paper';
import { format, parse } from 'date-fns';
import { fr } from 'date-fns/locale';

const CalendarTable = ({ data }) => {
    const theme = useTheme();

    if (!data || data.length === 0) {
        return (
            <View style={{ padding: 20, alignItems: 'center' }}>
                <Text>Chargement du calendrier...</Text>
            </View>
        );
    }

    // Helper to format time "HH:mm (EST)" -> "HH:mm"
    const cleanTime = (timeStr) => timeStr ? timeStr.split(' ')[0] : '-';

    return (
        <ScrollView horizontal contentContainerStyle={{ flexGrow: 1 }}>
            <DataTable>
                <DataTable.Header>
                    <DataTable.Title style={{ width: 50 }}>Jour</DataTable.Title>
                    <DataTable.Title style={styles.col}>Date</DataTable.Title>
                    <DataTable.Title style={styles.col}>Sahur</DataTable.Title>
                    <DataTable.Title style={styles.col}>Fajr</DataTable.Title>
                    <DataTable.Title style={styles.col}>Dhuhr</DataTable.Title>
                    <DataTable.Title style={styles.col}>Asr</DataTable.Title>
                    <DataTable.Title style={styles.col}>Maghrib</DataTable.Title>
                    <DataTable.Title style={styles.col}>Isha</DataTable.Title>
                </DataTable.Header>

                {data.map((day, index) => {
                    const isToday = day.gregorian.date === format(new Date(), 'dd-MM-yyyy');
                    return (
                        <DataTable.Row
                            key={index}
                            style={isToday ? { backgroundColor: theme.colors.primaryContainer } : {}}
                        >
                            <DataTable.Cell style={{ width: 50 }}>{day.hijri.day}</DataTable.Cell>
                            <DataTable.Cell style={styles.col}>
                                {day.gregorian.day}/{day.gregorian.month.number}
                            </DataTable.Cell>
                            <DataTable.Cell style={styles.col}>{cleanTime(day.timings.Imsak)}</DataTable.Cell>
                            <DataTable.Cell style={styles.col}>{cleanTime(day.timings.Fajr)}</DataTable.Cell>
                            <DataTable.Cell style={styles.col}>{cleanTime(day.timings.Dhuhr)}</DataTable.Cell>
                            <DataTable.Cell style={styles.col}>{cleanTime(day.timings.Asr)}</DataTable.Cell>
                            <DataTable.Cell style={styles.col}>
                                <Text style={{ fontWeight: 'bold', color: theme.colors.primary }}>
                                    {cleanTime(day.timings.Maghrib)}
                                </Text>
                            </DataTable.Cell>
                            <DataTable.Cell style={styles.col}>{cleanTime(day.timings.Isha)}</DataTable.Cell>
                        </DataTable.Row>
                    );
                })}
            </DataTable>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    col: {
        width: 60,
        justifyContent: 'center',
    },
});

export default CalendarTable;
