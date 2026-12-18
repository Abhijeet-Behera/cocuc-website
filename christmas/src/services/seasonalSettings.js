import { seasonalConfig } from "../config/seasonal.config";


// Current local settings provider

export async function getSeasonalSettings() {

    return seasonalConfig;

}


// Common Christmas activation check

export function isChristmasActive(
    settings,
    now = Date.now()
) {

    if (!settings?.enabled) {

        return false;

    }

    const christmas = settings.christmas;

    if (!christmas?.enabled) {

        return false;

    }

    if (!christmas.scheduleEnabled) {

        return true;

    }

    const start = Date.parse(
        christmas.startDate
    );

    const end = Date.parse(
        christmas.endDate
    );

    if (
        !Number.isFinite(start) ||
        !Number.isFinite(end) ||
        start >= end
    ) {

        return false;

    }

    return now >= start && now < end;

}


// Existing snowfall activation

export function isSnowfallActive(
    settings,
    now = Date.now()
) {

    return (
        isChristmasActive(settings, now) &&
        settings.christmas.snowfall?.enabled === true
    );

}


// New snow accumulation activation

export function isSnowAccumulationActive(
    settings,
    now = Date.now()
) {

    return (
        isChristmasActive(settings, now) &&
        settings.christmas.snowAccumulation?.enabled === true
    );

}