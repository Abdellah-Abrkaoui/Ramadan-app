import AsyncStorage from '@react-native-async-storage/async-storage';
import { format, addMonths, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';

const BASE_URL = 'https://api.aladhan.com/v1';

// Helper to normalize DD-MM-YYYY to remove leading zeros for comparison
const normalizeDate = (d) => {
    if (!d) return '';
    const parts = d.split('-');
    return parts.map(p => parseInt(p, 10)).join('-');
};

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
        // Updated cache key to force refresh for the fix
        const cacheKey = `ramadan_${year}_${latitude.toFixed(2)}_${longitude.toFixed(2)}_v3`;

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
            const response = await fetch(
                `${BASE_URL}/hToGCalendar/${ramadanMonth}/${year}`
            );
            const data = await response.json();

            if (data.code !== 200) throw new Error("Failed to fetch Ramadan days mapping");

            const days = data.data; // Array of days
            if (!days || days.length === 0) throw new Error("No Ramadan days found");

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
                const calUrl = `${BASE_URL}/calendar/${m.year}/${m.month}?latitude=${latitude}&longitude=${longitude}&method=${method}`;
                const calResp = await fetch(calUrl);
                const calJson = await calResp.json();
                if (calJson.code === 200) {
                    allPrayerDays = [...allPrayerDays, ...calJson.data];
                }
            }

            // Step 3: Merge Prayer Times with Ramadan Days
            // Structure final array: { hijriDate, gregorianDate, timings }
            const finalRamadanCalendar = days.map(ramadanDay => {
                // Normalize both dates to ensure matching works even if format differs slightly (01-02-2026 vs 1-2-2026)
                const targetDate = normalizeDate(ramadanDay.gregorian.date);

                const match = allPrayerDays.find(p => normalizeDate(p.date.gregorian.date) === targetDate);

                if (match) {
                    return {
                        hijri: ramadanDay.hijri,
                        gregorian: ramadanDay.gregorian,
                        timings: match.timings,
                        meta: match.meta
                    };
                }
                // If no match found, we ideally shouldn't drop it, but we lack timings.
                // However, with correct fetching, match SHOULD exist.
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
