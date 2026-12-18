"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Snowfall from "./Snowfall";

import SnowAccumulation from "./SnowAccumulation";

import {

    getSeasonalSettings,

    isSnowfallActive,

    isSnowAccumulationActive

} from "../services/seasonalSettings";


export default function SeasonalEffects() {

    const [settings, setSettings] = useState(null);

    const [snowfallActive, setSnowfallActive] =
        useState(false);

    const [accumulationActive, setAccumulationActive] =
        useState(false);


    // Load seasonal settings

    useEffect(() => {

        let mounted = true;

        async function loadSettings() {

            try {

                const data =
                    await getSeasonalSettings();

                if (mounted) {

                    setSettings(data);

                }

            } catch (error) {

                console.error(
                    "Unable to load seasonal settings:",
                    error
                );

            }

        }

        loadSettings();

        return () => {

            mounted = false;

        };

    }, []);


    // Check each seasonal feature independently

    useEffect(() => {

        if (!settings) {

            setSnowfallActive(false);

            setAccumulationActive(false);

            return;

        }

        function checkSeasonalStatus() {

            setSnowfallActive(
                isSnowfallActive(settings)
            );

            setAccumulationActive(
                isSnowAccumulationActive(settings)
            );

        }

        checkSeasonalStatus();

        const interval = setInterval(
            checkSeasonalStatus,
            30000
        );

        document.addEventListener(
            "visibilitychange",
            checkSeasonalStatus
        );

        return () => {

            clearInterval(interval);

            document.removeEventListener(
                "visibilitychange",
                checkSeasonalStatus
            );

        };

    }, [settings]);


    if (!settings) {

        return null;

    }


    return (

        <>

            {snowfallActive &&
                typeof document !== "undefined" &&
                createPortal(

                    <Snowfall
                        settings={
                            settings.christmas.snowfall
                        }
                    />,

                    document.body

                )
            }

            {accumulationActive && (

                <SnowAccumulation
                    settings={
                        settings.christmas.snowAccumulation
                    }
                />

            )}

        </>

    );

}