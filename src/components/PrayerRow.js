import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, Checkbox, useTheme } from 'react-native-paper';

const PrayerRow = ({ name, time, completed, onToggle }) => {
    const theme = useTheme();

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Checkbox
                    status={completed ? 'checked' : 'unchecked'}
                    onPress={onToggle}
                    color={theme.colors.primary}
                />
                <View style={{ marginLeft: 10 }}>
                    <Text variant="titleMedium" style={{ fontWeight: completed ? 'normal' : 'bold' }}>
                        {name}
                    </Text>
                </View>
            </View>
            <Text variant="titleLarge" style={{ color: theme.colors.primary }}>
                {time}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 15,
        marginVertical: 5,
        borderRadius: 10,
        elevation: 1,
    },
});

export default PrayerRow;
