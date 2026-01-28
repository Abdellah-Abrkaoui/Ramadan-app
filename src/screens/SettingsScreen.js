import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, List, Switch, Button, Divider, useTheme, Avatar } from 'react-native-paper';

const SettingsScreen = () => {
    const theme = useTheme();
    const [notificationsEnabled, setNotificationsEnabled] = useState(true);
    const [ramadanReminders, setRamadanReminders] = useState(true);
    const [isDarkMode, setIsDarkMode] = useState(false); // Controlled by theme context realistically
    const [expandedLocation, setExpandedLocation] = useState(false);

    const handleToggleTheme = () => {
        setIsDarkMode(!isDarkMode);
        Alert.alert("Info", "Theme switching will be implemented with Context.");
    };

    return (
        <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <View style={styles.header}>
                <Avatar.Icon size={64} icon="cog" style={{ backgroundColor: theme.colors.primaryContainer }} color={theme.colors.primary} />
                <Text variant="headlineMedium" style={{ marginTop: 10, fontWeight: 'bold', color: theme.colors.primary }}>Settings</Text>
            </View>

            <List.Section>
                <List.Subheader>General</List.Subheader>

                <List.Item
                    title="Prayer Notifications"
                    description="Athan at prayer times"
                    left={props => <List.Icon {...props} icon="bell" />}
                    right={() => <Switch value={notificationsEnabled} onValueChange={setNotificationsEnabled} color={theme.colors.primary} />}
                />
                <Divider />
                <List.Item
                    title="Ramadan Reminders"
                    description="Sahur, Iftar and Duas"
                    left={props => <List.Icon {...props} icon="calendar-clock" />}
                    right={() => <Switch value={ramadanReminders} onValueChange={setRamadanReminders} color={theme.colors.primary} />}
                />
            </List.Section>

            <List.Section>
                <List.Subheader>Personalization</List.Subheader>

                <List.Accordion
                    title="Location"
                    description="Paris, France (Auto Calc)"
                    left={props => <List.Icon {...props} icon="map-marker" />}
                    expanded={expandedLocation}
                    onPress={() => setExpandedLocation(!expandedLocation)}>
                    <List.Item title="Use current location" left={props => <List.Icon {...props} icon="crosshairs-gps" />} />
                    <List.Item title="Select manually" left={props => <List.Icon {...props} icon="city" />} />
                </List.Accordion>

                <Divider />

                <List.Item
                    title="Dark Mode"
                    left={props => <List.Icon {...props} icon="theme-light-dark" />}
                    right={() => <Switch value={isDarkMode} onValueChange={handleToggleTheme} color={theme.colors.primary} />}
                />

                <Divider />

                <List.Item
                    title="Language"
                    description="English"
                    left={props => <List.Icon {...props} icon="translate" />}
                    onPress={() => Alert.alert("Language", "Choice: English, French, Arabic")}
                />
            </List.Section>

            <List.Section>
                <List.Subheader>About</List.Subheader>
                <List.Item
                    title="App Version"
                    description="1.0.0"
                    left={props => <List.Icon {...props} icon="information" />}
                />
                <List.Item
                    title="Help & Support"
                    left={props => <List.Icon {...props} icon="help-circle" />}
                    onPress={() => { }}
                />
                <List.Item
                    title="Privacy Policy"
                    left={props => <List.Icon {...props} icon="shield-check" />}
                    onPress={() => { }}
                />
            </List.Section>

            <View style={{ padding: 20 }}>
                <Button mode="outlined" textColor="red" onPress={() => Alert.alert("Warning", "Reset all data?")}>
                    Reset Data
                </Button>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        alignItems: 'center',
        paddingVertical: 30,
    }
});

export default SettingsScreen;
