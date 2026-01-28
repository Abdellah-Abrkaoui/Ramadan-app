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
        Alert.alert("Info", "Le changement de thème sera implémenté avec le Context.");
    };

    return (
        <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <View style={styles.header}>
                <Avatar.Icon size={64} icon="cog" style={{ backgroundColor: theme.colors.primaryContainer }} color={theme.colors.primary} />
                <Text variant="headlineMedium" style={{ marginTop: 10, fontWeight: 'bold', color: theme.colors.primary }}>Paramètres</Text>
            </View>

            <List.Section>
                <List.Subheader>Général</List.Subheader>

                <List.Item
                    title="Notifications de prière"
                    description="Athan aux heures de prière"
                    left={props => <List.Icon {...props} icon="bell" />}
                    right={() => <Switch value={notificationsEnabled} onValueChange={setNotificationsEnabled} color={theme.colors.primary} />}
                />
                <Divider />
                <List.Item
                    title="Rappels Ramadan"
                    description="Sahur, Iftar et Duas"
                    left={props => <List.Icon {...props} icon="calendar-clock" />}
                    right={() => <Switch value={ramadanReminders} onValueChange={setRamadanReminders} color={theme.colors.primary} />}
                />
            </List.Section>

            <List.Section>
                <List.Subheader>Personnalisation</List.Subheader>

                <List.Accordion
                    title="Localisation"
                    description="Paris, France (Calcul auto)"
                    left={props => <List.Icon {...props} icon="map-marker" />}
                    expanded={expandedLocation}
                    onPress={() => setExpandedLocation(!expandedLocation)}>
                    <List.Item title="Utiliser la position actuelle" left={props => <List.Icon {...props} icon="crosshairs-gps" />} />
                    <List.Item title="Choisir manuellement" left={props => <List.Icon {...props} icon="city" />} />
                </List.Accordion>

                <Divider />

                <List.Item
                    title="Thème sombre"
                    left={props => <List.Icon {...props} icon="theme-light-dark" />}
                    right={() => <Switch value={isDarkMode} onValueChange={handleToggleTheme} color={theme.colors.primary} />}
                />

                <Divider />

                <List.Item
                    title="Langue"
                    description="Français"
                    left={props => <List.Icon {...props} icon="translate" />}
                    onPress={() => Alert.alert("Langue", "Choix de langue: Français, English, Arabe")}
                />
            </List.Section>

            <List.Section>
                <List.Subheader>A propos</List.Subheader>
                <List.Item
                    title="Version de l'application"
                    description="1.0.0"
                    left={props => <List.Icon {...props} icon="information" />}
                />
                <List.Item
                    title="Aide et Support"
                    left={props => <List.Icon {...props} icon="help-circle" />}
                    onPress={() => { }}
                />
                <List.Item
                    title="Politique de confidentialité"
                    left={props => <List.Icon {...props} icon="shield-check" />}
                    onPress={() => { }}
                />
            </List.Section>

            <View style={{ padding: 20 }}>
                <Button mode="outlined" textColor="red" onPress={() => Alert.alert("Attention", "Réinitialiser toutes les données?")}>
                    Réinitialiser les données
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
