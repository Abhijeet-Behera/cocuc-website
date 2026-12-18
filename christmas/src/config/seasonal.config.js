export const seasonalConfig = {

    // Master switch for all seasonal updates
    enabled: true,

    christmas: {

        winterFooter: {
            enabled: true
        },

        // Enable Christmas updates
        enabled: true,

        // Enable automatic scheduling
        scheduleEnabled: true,

        // Activation and expiry dates (IST)
        startDate: "2026-12-10T00:00:00+05:30",
        endDate: "2027-01-06T00:00:00+05:30",

        snowfall: {

            enabled: true,

            // Number of snow particles
            flakeCount: 150,

            // Particle radius
            minSize: 12,
            maxSize: 30,

            // Particle transparency
            minOpacity: 0.3,
            maxOpacity: 0.8,

            // Falling speed
            minSpeed: 0.5,
            maxSpeed: 1.5,

            // Mouse interaction radius
            interactionRadius: 150
        },


        snowAccumulation: {

            enabled: true,

            accumulationTime: 5000,

            maxSnowHeight: 7,

            particleCount: 65,

            gravity: 260,

            minParticleSize: 1,

            maxParticleSize: 3,

            particleLifetime: 2500,

            // New button accumulation settings
            buttons: {

                enabled: true,

                minDelay: 2000,

                maxDelay: 8000,

                minAccumulationTime: 3000,

                maxAccumulationTime: 7000,

                maxSnowHeight: 5,

                particleCount: 35

            }

        }
    }
};