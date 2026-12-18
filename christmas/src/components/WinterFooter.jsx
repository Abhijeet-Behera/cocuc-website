"use client";

import { useEffect } from "react";

import {
    getSeasonalSettings,
    isChristmasActive
} from "../services/seasonalSettings";

import "../styles/winterFooter.css";

export default function WinterFooter() {

    useEffect(() => {

        let disposed = false;

        const root = document.documentElement;

        async function updateFooter() {

            try {

                const settings =
                    await getSeasonalSettings();

                if (disposed) return;

                const active =
                    isChristmasActive(settings) &&
                    settings.christmas.winterFooter?.enabled === true;

                if (active) {

                    root.setAttribute(
                        "data-christmas-winter-footer",
                        "true"
                    );

                } else {

                    root.removeAttribute(
                        "data-christmas-winter-footer"
                    );

                }

            } catch (error) {

                if (disposed) return;

                root.removeAttribute(
                    "data-christmas-winter-footer"
                );

                console.error(
                    "Winter footer settings error:",
                    error
                );

            }

        }

        updateFooter();

        const interval = setInterval(
            updateFooter,
            30000
        );

        document.addEventListener(
            "visibilitychange",
            updateFooter
        );

        return () => {

            disposed = true;

            clearInterval(interval);

            document.removeEventListener(
                "visibilitychange",
                updateFooter
            );

            root.removeAttribute(
                "data-christmas-winter-footer"
            );

        };

    }, []);

    return null;

}