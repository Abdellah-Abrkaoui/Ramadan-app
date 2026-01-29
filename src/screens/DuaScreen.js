import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Image, ImageBackground, TouchableOpacity, Dimensions, Share } from 'react-native';
import { Text, IconButton, useTheme } from 'react-native-paper';

const { width } = Dimensions.get('window');

const GRID_ITEMS = [
    { id: 1, title: 'Azkar Dua', icon: 'hand-coin', color: '#4285F4', bg: '#E8F0FE' },
    { id: 2, title: 'Daily Dua', icon: 'human-handsdown', color: '#34A853', bg: '#E6F4EA' },
    { id: 3, title: 'Hisnul Muslim', icon: 'mosque', color: '#8AB4F8', bg: '#E8F0FE' }, // approximating purple/blue
    { id: 4, title: 'Ramadan Dua', icon: 'star-crescent', color: '#F9AB00', bg: '#FEF7E0' },
    { id: 5, title: 'Hajj & Umrah', icon: 'cube-outline', color: '#4285F4', bg: '#E8F0FE' },
    { id: 6, title: 'Verse Notes', icon: 'book-open-variant', color: '#34A853', bg: '#E6F4EA' },
];

const DAILY_DUA = {
    arabic: "سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ ، وَتَبَارَكَ اسْمُكَ ، وَتَعَالَى جَدُّكَ ، وَلَا إِلَهَ غَيْرُكَ",
    translation: "Glory is to You O Allah, and praise. Blessed is Your Name and Exalted is Your Majesty. There is none worthy of worship but You.",
    title: "Daily Dua"
};

const DuaScreen = ({ navigation }) => {
    const theme = useTheme();

    const handleShare = async () => {
        try {
            await Share.share({
                message: `${DAILY_DUA.title}\n\n${DAILY_DUA.arabic}\n\n${DAILY_DUA.translation}`,
            });
        } catch (error) {
            console.error(error.message);
        }
    };

    const GridItem = ({ item }) => (
        <TouchableOpacity
            style={styles.gridItem}
            onPress={() => navigation.navigate('DuaDetail', {
                title: item.title,
                category: item.id,
                color: item.bg
            })}
        >
            <View style={[styles.iconContainer, { backgroundColor: item.color }]}>
                <IconButton icon={item.icon} iconColor="white" size={30} />
            </View>
            <Text style={styles.gridLabel} variant="bodyMedium">{item.title}</Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <ImageBackground
                    source={require('../../assets/mosque_bg.png')}
                    style={styles.headerBackground}
                    imageStyle={styles.headerImage}
                >
                    <View style={styles.headerOverlay}>
                        <View style={styles.headerTop}>
                            <Text variant="headlineMedium" style={styles.headerTitle}>All Duas</Text>
                            {/* Settings button removed */}
                        </View>
                    </View>
                </ImageBackground>

                {/* Content Container */}
                <View style={styles.contentContainer}>
                    {/* Functionalities Grid */}
                    <Text variant="titleLarge" style={styles.sectionTitle}>Features</Text>
                    <View style={styles.grid}>
                        {GRID_ITEMS.map((item) => (
                            <GridItem key={item.id} item={item} />
                        ))}
                    </View>

                    {/* Daily Dua Card */}
                    <View style={styles.dailyCard}>
                        <ImageBackground
                            style={styles.cardBackground}
                            resizeMode="cover"
                            source={require('../../assets/mosque_bg.png')} // Reuse subtle pattern or just color
                            imageStyle={{ opacity: 0.1, borderRadius: 20 }}
                        >
                            <View style={{ backgroundColor: '#1B7D2D', borderRadius: 20, padding: 20, overflow: 'hidden' }}>
                                {/* Pattern overlay simulation */}
                                <View style={styles.cardHeader}>
                                    <View>
                                        <Text style={styles.dailyTitle}>Daily</Text>
                                        <Text style={styles.dailySubtitle}>Dua</Text>
                                    </View>
                                    <IconButton icon="share-variant" iconColor="white" onPress={handleShare} />
                                </View>

                                <Text style={styles.arabicText}>{DAILY_DUA.arabic}</Text>

                                <View style={styles.translationContainer}>
                                    <Text style={styles.translationText}>1. {DAILY_DUA.translation}</Text>
                                    <Image
                                        source={require('../../assets/dua_illustration.png')}
                                        style={styles.cardGraphic}
                                    />
                                </View>
                            </View>
                        </ImageBackground>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F5F2', // Creamy background
    },
    headerBackground: {
        width: '100%',
        height: 200,
        justifyContent: 'flex-end',
    },
    headerImage: {
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
    },
    headerOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.3)',
        padding: 20,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 40,
    },
    headerTitle: {
        color: 'white',
        fontWeight: 'bold',
    },
    contentContainer: {
        flex: 1,
        backgroundColor: '#F8F5F2',
        marginTop: -30,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        paddingHorizontal: 20,
        paddingTop: 30,
    },
    sectionTitle: {
        fontWeight: 'bold',
        marginBottom: 20,
        color: '#333',
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    gridItem: {
        width: '30%',
        alignItems: 'center',
        marginBottom: 20,
    },
    iconContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
        elevation: 2,
    },
    gridLabel: {
        textAlign: 'center',
        fontSize: 12,
        fontWeight: '600',
        color: '#333',
    },
    dailyCard: {
        marginTop: 10,
        marginBottom: 30,
        borderRadius: 20,
        elevation: 4,
    },
    cardBackground: {
        borderRadius: 20,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 15,
    },
    dailyTitle: {
        color: 'white',
        fontSize: 24,
        fontFamily: 'serif',
        fontStyle: 'italic',
    },
    dailySubtitle: {
        color: 'white',
        fontSize: 24,
        fontWeight: 'bold',
        marginTop: -5,
    },
    arabicText: {
        color: 'white',
        fontSize: 22,
        textAlign: 'right',
        marginBottom: 20,
        lineHeight: 35,
    },
    translationContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
    },
    translationText: {
        color: 'white',
        fontSize: 14,
        flex: 1,
        marginRight: 10,
        lineHeight: 20,
    },
    cardGraphic: {
        width: 80,
        height: 80,
        resizeMode: 'contain',
    },
});

export default DuaScreen;
