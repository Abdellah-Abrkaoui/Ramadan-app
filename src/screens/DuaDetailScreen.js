import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Share, TouchableOpacity } from 'react-native';
import { Text, Card, IconButton, useTheme, Appbar, List } from 'react-native-paper';
import { DUA_DATA } from '../data/duaData';
import { Audio } from 'expo-av';

const DuaDetailScreen = ({ route, navigation }) => {
    // If route.params.duas is provided, use it (for nested navigation), otherwise look up by title from DUA_DATA
    const { title, category, color, duas: paramDuas } = route.params;
    const theme = useTheme();
    const [sound, setSound] = useState();
    const [isPlaying, setIsPlaying] = useState(null); // stores the id of the currently playing dua

    const data = paramDuas || DUA_DATA[title] || [];

    // Helper to check if data is a list of categories (Hisnul Muslim style) or actual duas
    const isCategoryList = data.length > 0 && data[0].data && Array.isArray(data[0].data);

    async function playSound(url, id) {
        if (!url) return;
        try {
            if (sound) {
                await sound.unloadAsync();
            }
            const { sound: newSound } = await Audio.Sound.createAsync({ uri: url });
            setSound(newSound);
            setIsPlaying(id);
            await newSound.playAsync();
            newSound.setOnPlaybackStatusUpdate((status) => {
                if (status.didJustFinish) {
                    setIsPlaying(null);
                }
            });
        } catch (error) {
            console.error("Error playing sound", error);
        }
    }

    async function stopSound() {
        if (sound) {
            await sound.stopAsync();
            setIsPlaying(null);
        }
    }

    useEffect(() => {
        return sound
            ? () => {
                sound.unloadAsync();
            }
            : undefined;
    }, [sound]);

    const handleShare = async (dua) => {
        try {
            const message = `${title || ''}\n\n${dua.arabic}\n${dua.pronunciation || ''}\n\n${dua.translation}`;
            await Share.share({
                message: message.trim(),
            });
        } catch (error) {
            console.error(error.message);
        }
    };

    if (isCategoryList) {
        return (
            <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
                <Appbar.Header style={{ backgroundColor: color || theme.colors.surface }}>
                    <Appbar.BackAction onPress={() => navigation.goBack()} />
                    <Appbar.Content title={title} />
                </Appbar.Header>
                <ScrollView contentContainerStyle={styles.content}>
                    {data.map((item, index) => (
                        <Card
                            key={item.id || index}
                            style={styles.categoryCard}
                            onPress={() => navigation.push('DuaDetail', {
                                title: item.title,
                                duas: item.data,
                                color: color
                            })}
                        >
                            <Card.Content style={styles.categoryCardContent}>
                                <Text variant="titleMedium" style={{ fontWeight: 'bold' }}>{item.title}</Text>
                                <IconButton icon="chevron-right" />
                            </Card.Content>
                        </Card>
                    ))}
                </ScrollView>
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <Appbar.Header style={{ backgroundColor: color || theme.colors.surface }}>
                <Appbar.BackAction onPress={() => navigation.goBack()} />
                <Appbar.Content title={title} />
            </Appbar.Header>

            <ScrollView contentContainerStyle={styles.content}>
                {data.length === 0 ? (
                    <Text style={{ textAlign: 'center', marginTop: 50, color: 'gray' }}>
                        No duas available for this category yet.
                    </Text>
                ) : (
                    data.map((dua, index) => (
                        <Card key={dua.id || index} style={styles.card}>
                            <Card.Content>
                                <View style={styles.cardHeader}>
                                    <Text variant="titleMedium" style={{ color: theme.colors.primary }}>Dua {index + 1}</Text>
                                    <View style={{ flexDirection: 'row' }}>
                                        {dua.audio && (
                                            <IconButton
                                                icon={isPlaying === (dua.id || index) ? "stop" : "play-circle"}
                                                size={24}
                                                iconColor={theme.colors.primary}
                                                onPress={() => isPlaying === (dua.id || index) ? stopSound() : playSound(dua.audio, dua.id || index)}
                                            />
                                        )}
                                        <IconButton
                                            icon="share-variant"
                                            size={20}
                                            onPress={() => handleShare(dua)}
                                        />
                                    </View>
                                </View>

                                <Text variant="headlineMedium" style={styles.arabic}>{dua.arabic}</Text>
                                {dua.pronunciation ? <Text variant="bodySmall" style={styles.pronunciation}>{dua.pronunciation}</Text> : null}
                                <Text variant="bodyMedium" style={styles.translation}>{dua.translation}</Text>
                                {dua.reference ? <Text variant="bodySmall" style={styles.reference}>{dua.reference}</Text> : null}
                                {dua.repeat ? <Text style={styles.repeatText}>Repeat: {dua.repeat}x</Text> : null}
                            </Card.Content>
                        </Card>
                    ))
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        padding: 16,
    },
    card: {
        marginBottom: 16,
        borderRadius: 12,
        elevation: 2,
        backgroundColor: 'white',
    },
    categoryCard: {
        marginBottom: 12,
        borderRadius: 8,
        elevation: 1,
        backgroundColor: 'white',
    },
    categoryCardContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    arabic: {
        textAlign: 'right',
        fontSize: 24,
        lineHeight: 40,
        marginBottom: 12,
        fontFamily: 'serif',
    },
    pronunciation: {
        fontStyle: 'italic',
        marginBottom: 8,
        color: '#555',
    },
    translation: {
        color: '#333',
        lineHeight: 20,
    },
    reference: {
        marginTop: 8,
        color: 'gray',
        fontStyle: 'italic',
    },
    repeatText: {
        marginTop: 10,
        fontSize: 12,
        color: '#666',
        fontWeight: 'bold',
        textAlign: 'right',
    }
});

export default DuaDetailScreen;
