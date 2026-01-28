import AsyncStorage from '@react-native-async-storage/async-storage';
import { format, addMonths, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';

const BASE_URL = 'https://api.aladhan.com/v1';

export const PrayerService = {

    /**
     * Fetch today's prayer times for a given location.
     * Tries to fetch from API, falls back to cache, then throws.
     */
    getTodayPrayerTimes: async (latitude, longitude, method) => {
        const dateStr = format(new Date(), 'dd-MM-yyyy');
        const cacheKey = `today_prayers_${dateStr}_${latitude.toFixed(2)}_${longitude.toFixed(2)}`;

        // 1. Try Cache
        try {
            const cached = await AsyncStorage.getItem(cacheKey);
            if (cached) {
                return JSON.parse(cached);
            }
        } catch (e) {
            console.warn("Cache read error", e);
        }

        // 2. Fetch API
        try {
            const response = await fetch(
                `${BASE_URL}/timings/${dateStr}?latitude=${latitude}&longitude=${longitude}&method=${method}`
            );
            const json = await response.json();

            if (json.code === 200) {
                // Cache result
                AsyncStorage.setItem(cacheKey, JSON.stringify(json.data)).catch(e => console.warn(e));
                return json.data;
            } else {
                throw new Error('API_ERROR');
            }
        } catch (error) {
            console.error("Fetch Prayer Error", error);
            throw error;
        }
    },

    /**
     * Fetch full Ramadan calendar.
     * Since we need Ramadan specifically, we first find out when Ramadan is.
     * Then we fetch the calendar for that month.
     */
    getRamadanCalendar: async (latitude, longitude, method, year = 1447) => {
        const cacheKey = `ramadan_${year}_${latitude.toFixed(2)}_${longitude.toFixed(2)}`;

        // 1. Try Cache
        try {
            const cached = await AsyncStorage.getItem(cacheKey);
            if (cached) {
                console.log("Returning user cached Ramadan calendar");
                return JSON.parse(cached);
            }
        } catch (e) {
            console.warn("Cache read error", e);
        }

        console.log("Fetching Ramadan Calendar from API...");

        try {
            // Step 1: Get Ramadan Gregorian start/end dates for the specified Hijri year
            const ramadanMonth = 9;
            const correction = method === 21 ? 1 : 0; // Morocco adjustment often +1

            const response = await fetch(
                `${BASE_URL}/hToGCalendar/${ramadanMonth}/${year}?method=${method}&adjustment=${correction}`
            );
            const data = await response.json();

            if (data.code !== 200) throw new Error("Failed to fetch Ramadan days mapping");

            // data.data is an array of days for Ramadan.
            // However, this endpoint ONLY returns the mapping (Hijri <-> Greg). It DOES NOT return prayer times for coordinates.
            // We need prayer times.

            // Optimization: Instead of 30 calls, we identify the Gregorian months involved.
            // Ramadan usually spans 2 Gregorian months.
            const days = data.data; // Array of objects
            const gregorianDates = days.map(d => d.gregorian);

            // Get unique Month/Year combinations from the Gregorian dates
            const monthsToFetch = [];
            const seen = new Set();

            gregorianDates.forEach(d => {
                const key = `${d.month.number}-${d.year}`;
                if (!seen.has(key)) {
                    seen.add(key);
                    monthsToFetch.push({ month: d.month.number, year: d.year });
                }
            });

            // Step 2: Fetch Prayer Calendar for these Gregorian months
            let allPrayerDays = [];

            for (const m of monthsToFetch) {
                const calResp = await fetch(
                    `${BASE_URL}/calendar/${m.year}/${m.month}?latitude=${latitude}&longitude=${longitude}&method=${method}`
                );
                const calJson = await calResp.json();
                if (calJson.code === 200) {
                    allPrayerDays = [...allPrayerDays, ...calJson.data];
                }
            }

            // Step 3: Merge Prayer Times with Ramadan Days
            // Structure final array: { hijriDate, gregorianDate, timings }
            const finalRamadanCalendar = days.map(ramadanDay => {
                // Find matching Gregorian day in values fetched
                const match = allPrayerDays.find(p => p.date.gregorian.date === ramadanDay.gregorian.date);

                if (match) {
                    return {
                        hijri: ramadanDay.hijri,
                        gregorian: ramadanDay.gregorian,
                        timings: match.timings,
                        meta: match.meta
                    };
                }
                return null;
            }).filter(d => d !== null);

            // Cache
            AsyncStorage.setItem(cacheKey, JSON.stringify(finalRamadanCalendar)).catch(e => console.warn(e));

            return finalRamadanCalendar;

        } catch (error) {
            console.error("Ramadan Calendar Fetch Error", error);
            throw error;
        }
    }
};
