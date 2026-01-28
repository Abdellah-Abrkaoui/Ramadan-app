import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { format } from 'date-fns';
import { enUS } from 'date-fns/locale';

const CalendarTable = ({ data }) => {
    const theme = useTheme();

    if (!data || data.length === 0) {
        return (
            <View style={{ padding: 20, alignItems: 'center' }}>
                <Text>Loading calendar...</Text>
            </View>
        );
    }

    const cleanTime = (timeStr) => timeStr ? timeStr.split(' ')[0] : '-';

    const HeaderPill = ({ title }) => (
        <View style={[styles.headerPill, { backgroundColor: '#1B7D2D' }]}>
            <Text style={styles.headerText}>{title}</Text>
        </View>
    );

    return (
        <View style={styles.container}>
            {/* Header Row */}
            <View style={styles.row}>
                <View style={[styles.cell, { flex: 0.8 }]}>
                    <HeaderPill title="No." />
                </View>
                <View style={[styles.cell, { flex: 1.5 }]}>
                    <HeaderPill title="Date" />
                </View>
                <View style={[styles.cell, { flex: 1 }]}>
                    <HeaderPill title="Day" />
                </View>
                <View style={[styles.cell, { flex: 1.2 }]}>
                    <HeaderPill title="Sahur" />
                </View>
                <View style={[styles.cell, { flex: 1.2 }]}>
                    <HeaderPill title="Iftar" />
                </View>
            </View>

            {/* Data Rows */}
            {data.map((day, index) => {
                const isEven = index % 2 === 0;
                const dateObj = new Date(day.gregorian.date.split('-').reverse().join('-')); // Parse DD-MM-YYYY
                const monthShort = format(dateObj, 'MMM', { locale: enUS });
                const dayShort = format(dateObj, 'd');
                const weekdayShort = format(dateObj, 'EEE', { locale: enUS });

                return (
                    <View key={index} style={[styles.row, styles.dataRow, { borderBottomWidth: 1, borderBottomColor: '#f0f0f0' }]}>
                        <View style={[styles.cell, { flex: 0.8 }]}>
                            <Text style={styles.cellTextBold}>{day.hijri.day}</Text>
                        </View>
                        <View style={[styles.cell, { flex: 1.5 }]}>
                            <Text style={styles.cellTextBold}>{dayShort} {monthShort}</Text>
                        </View>
                        <View style={[styles.cell, { flex: 1 }]}>
                            <Text style={styles.cellTextBold}>{weekdayShort}</Text>
                        </View>
                        <View style={[styles.cell, { flex: 1.2 }]}>
                            <Text style={styles.cellText}>{cleanTime(day.timings.Imsak)}</Text>
                        </View>
                        <View style={[styles.cell, { flex: 1.2 }]}>
                            <Text style={styles.cellText}>{cleanTime(day.timings.Maghrib)}</Text>
                        </View>
                    </View>
                );
            })}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 10,
        marginTop: 10,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    dataRow: {
        paddingVertical: 12,
    },
    cell: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerPill: {
        borderRadius: 20,
        paddingVertical: 6,
        width: '90%',
        alignItems: 'center',
    },
    headerText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 12,
    },
    cellText: {
        fontSize: 13,
        color: '#333',
    },
    cellTextBold: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#333',
    }
});

export default CalendarTable;
