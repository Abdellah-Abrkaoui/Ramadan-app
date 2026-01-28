import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Image, Share } from 'react-native';
import { Text, Card, IconButton, Chip, useTheme, FAB } from 'react-native-paper';

const DUAS = [
    {
        id: 1,
        title: "Iftar Dua",
        arabic: "اللهم لك صمت وعلى رزقك أفطرت",
        pronunciation: "Allahumma laka sumtu wa 'ala rizqika aftartu",
        translation: "O Allah! I fasted for You and I believe in You and I put my trust in You and I break my fast with Your sustenance.",
        category: 'Iftar'
    },
    {
        id: 2,
        title: "Dua for Forgiveness",
        arabic: "اللهم إنك عفو تحب العفو فاعف عني",
        pronunciation: "Allahumma innaka 'afuwwun tuhibbul 'afwa fa'fu 'anni",
        translation: "O Allah, You are Forgiving and love forgiveness, so forgive me.",
        category: 'Laylat al-Qadr'
    },
    {
        id: 3,
        title: "Dua Before Eating",
        arabic: "باسم الله",
        pronunciation: "Bismillah",
        translation: "In the name of Allah.",
        category: 'Daily'
    }
];

const DuaScreen = () => {
    const theme = useTheme();
    const [favorites, setFavorites] = useState([]);
    const [filter, setFilter] = useState('All');

    const toggleFavorite = (id) => {
        if (favorites.includes(id)) {
            setFavorites(favorites.filter(fid => fid !== id));
        } else {
            setFavorites([...favorites, id]);
        }
    };

    const handleShare = async (dua) => {
        try {
            await Share.share({
                message: `${dua.title}\n\n${dua.arabic}\n${dua.pronunciation}\n\n${dua.translation}`,
            });
        } catch (error) {
            console.error(error.message);
        }
    };

    const filteredDuas = filter === 'Favorites'
        ? DUAS.filter(d => favorites.includes(d.id))
        : DUAS;

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <ScrollView contentContainerStyle={{ paddingBottom: 80 }}>
                {/* Header Illustration */}
                <View style={[styles.header, { backgroundColor: theme.colors.primaryContainer }]}>
                    <Image source={require('../../assets/dua_illustration.png')} style={styles.illustration} />
                    <Text variant="headlineSmall" style={{ marginTop: 10, color: theme.colors.onPrimaryContainer, fontWeight: 'bold' }}>
                        Duas & Dhikr
                    </Text>
                </View>

                {/* Filters */}
                <View style={styles.filters}>
                    <Chip
                        selected={filter === 'All'}
                        onPress={() => setFilter('All')}
                        style={styles.chip}
                        showSelectedOverlay
                    >
                        All
                    </Chip>
                    <Chip
                        selected={filter === 'Favorites'}
                        onPress={() => setFilter('Favorites')}
                        style={styles.chip}
                        icon="heart"
                        showSelectedOverlay
                    >
                        Favorites
                    </Chip>
                </View>

                {/* Dua List */}
                <View style={styles.list}>
                    {filteredDuas.map((dua) => (
                        <Card key={dua.id} style={styles.card}>
                            <Card.Content>
                                <View style={styles.cardHeader}>
                                    <Text variant="titleMedium" style={{ color: theme.colors.primary }}>{dua.title}</Text>
                                    <View style={{ flexDirection: 'row' }}>
                                        <IconButton
                                            icon={favorites.includes(dua.id) ? "heart" : "heart-outline"}
                                            iconColor={favorites.includes(dua.id) ? "red" : "gray"}
                                            size={20}
                                            onPress={() => toggleFavorite(dua.id)}
                                        />
                                        <IconButton
                                            icon="share-variant"
                                            size={20}
                                            onPress={() => handleShare(dua)}
                                        />
                                    </View>
                                </View>

                                <Text variant="headlineMedium" style={styles.arabic}>{dua.arabic}</Text>
                                <Divider style={{ marginVertical: 10 }} />
                                <Text variant="bodySmall" style={{ fontStyle: 'italic', marginBottom: 5 }}>{dua.pronunciation}</Text>
                                <Text variant="bodyMedium">{dua.translation}</Text>
                            </Card.Content>
                        </Card>
                    ))}
                    {filteredDuas.length === 0 && (
                        <Text style={{ textAlign: 'center', marginTop: 20, color: 'gray' }}>No duas found.</Text>
                    )}
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        alignItems: 'center',
        paddingVertical: 30,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    illustration: {
        width: 120,
        height: 120,
        resizeMode: 'contain',
    },
    filters: {
        flexDirection: 'row',
        padding: 15,
        justifyContent: 'center',
    },
    chip: {
        marginHorizontal: 5,
    },
    list: {
        paddingHorizontal: 15,
    },
    card: {
        marginBottom: 15,
        borderRadius: 15,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    arabic: {
        textAlign: 'right',
        fontFamily: 'serif', // System font for now
        marginBottom: 5,
    },
});

import { Divider } from 'react-native-paper'; // Missing import added

export default DuaScreen;
