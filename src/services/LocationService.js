import * as Location from 'expo-location';

// Calculation Methods Mapped by Region
const METHODS = {
    MOROCCO: 21,
    EUROPE: 3, // Muslim World League
    NORTH_AMERICA: 2, // ISNA
    EGYPT: 5,
    KSA: 4, // Umm al-Qura
    DEFAULT: 3 // Muslim World League as fallback
};

export const LocationService = {
    /**
     * Request permissions and get current location.
     * Returns object with { latitude, longitude, method, city, country } or throws error.
     */
    getLocation: async () => {
        try {
            let { status } = await Location.requestForegroundPermissionsAsync();

            if (status !== 'granted') {
                throw new Error('PERMISSION_DENIED');
            }

            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            });

            const { latitude, longitude } = location.coords;

            // Reverse geocoding to get city/country name (optional but nice for UI)
            let city = 'Unknown';
            let country = 'Unknown';
            try {
                const places = await Location.reverseGeocodeAsync({ latitude, longitude });
                if (places && places.length > 0) {
                    city = places[0].city || places[0].district || 'Ma position';
                    country = places[0].country || '';
                }
            } catch (e) {
                console.warn("Reverse geocoding failed", e);
            }

            const method = LocationService.detectMethod(latitude, longitude, country);

            return {
                latitude,
                longitude,
                method,
                city,
                country
            };

        } catch (error) {
            console.error("Location Error:", error);
            throw error;
        }
    },

    /**
     * Returns a fallback location (Casablanca, Morocco)
     */
    getFallbackLocation: () => {
        return {
            latitude: 33.5731,
            longitude: -7.5898,
            method: METHODS.MOROCCO,
            city: 'Casablanca',
            country: 'Morocco'
        };
    },

    /**
     * Detects the appropriate prayer calculation method based on coordinates/country.
     */
    detectMethod: (lat, lon, countryIso) => {
        // Rough bounding boxes or country check
        // Ideally use country check if available, otherwise coordinates

        // Morocco: Lat 21-36, Lon -17 to -1
        if (lat >= 21 && lat <= 36 && lon >= -17 && lon <= -1) return METHODS.MOROCCO;

        // Europe (Roughly): Lat 36-72, Lon -25 to 60
        if (lat >= 36 && lat <= 72 && lon >= -25 && lon <= 60) return METHODS.EUROPE;

        // North America: Lat 15-72, Lon -170 to -50
        if (lat >= 15 && lat <= 72 && lon >= -170 && lon <= -50) return METHODS.NORTH_AMERICA;

        // Egypt
        if (lat >= 22 && lat <= 32 && lon >= 25 && lon <= 35) return METHODS.EGYPT;

        // Saudi Arabia / Gulf
        if (lat >= 16 && lat <= 32 && lon >= 34 && lon <= 56) return METHODS.KSA;

        return METHODS.DEFAULT;
    }
};
