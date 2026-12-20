"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import styles from "../styles/snowAccumulation.module.css";

export default function SnowAccumulation({ settings }) {

    const canvasRef = useRef(null);

    useEffect(() => {

        const canvas = canvasRef.current;

        if (!canvas) return;

        const ctx = canvas.getContext("2d");

        if (!ctx) return;

        const layer = canvas.parentElement;
        if (!layer) return;

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        const {
            accumulationTime = 5000,
            maxSnowHeight = 7,
            particleCount = 65,
            gravity = 260,
            minParticleSize = 1,
            maxParticleSize = 3,
            particleLifetime = 2500
        } = settings || {};

        let width = 0;
        let height = 0;

        let animationId = null;
        let lastTime = null;

        let disposed = false;

        let particles = [];

        const cardStates = new Map();

        const buttonSettings = {
            enabled: true,
            minDelay: 2000,
            maxDelay: 8000,
            minAccumulationTime: 3000,
            maxAccumulationTime: 7000,
            maxSnowHeight: 5,
            particleCount: 35,

            ...settings?.buttons
        };

        const buttonSelector =
            "[data-christmas-snow-button]";

        const selector =
            "[data-christmas-snow-card]";


        // Generate random values

        function random(min, max) {

            return min + Math.random() * (max - min);

        }


        function createTargetState(isButton, rect) {

            return {

                amount: 0,

                hovered: false,

                isButton: isButton,

                seed: Math.random() * Math.PI * 2,

                previousRect: rect,

                delayRemaining: isButton
                    ? random(
                        buttonSettings.minDelay,
                        buttonSettings.maxDelay
                    )
                    : 0,

                buildDuration: isButton
                    ? random(
                        buttonSettings.minAccumulationTime,
                        buttonSettings.maxAccumulationTime
                    )
                    : accumulationTime

            };

        }

        function restartButtonAccumulation(state) {

            state.amount = 0;

            state.delayRemaining = random(
                buttonSettings.minDelay,
                buttonSettings.maxDelay
            );

            state.buildDuration = random(
                buttonSettings.minAccumulationTime,
                buttonSettings.maxAccumulationTime
            );

            state.seed = Math.random() * Math.PI * 2;

        }


        // Resize according to hero dimensions

        function resizeCanvas() {

            width = layer.clientWidth;
            height = layer.clientHeight;

            const dpr = Math.min(
                window.devicePixelRatio || 1,
                2
            );

            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);

            ctx.setTransform(
                dpr, 0, 0, dpr, 0, 0
            );

        }


        // Obtain card coordinates relative to canvas

        function getCardRect(card, canvasRect) {

            const rect = card.getBoundingClientRect();

            return {
                x: rect.left - canvasRect.left,
                y: rect.top - canvasRect.top,
                width: rect.width,
                height: rect.height
            };

        }


        // Draw accumulated snow on the top edge

        function drawSnowCap(rect, state) {

            if (state.amount <= 0) return;

            const padding = Math.min(
                8,
                rect.width / 4
            );

            const left = rect.x + padding;

            const snowWidth = Math.max(
                0,
                rect.width - padding * 2
            );

            if (snowWidth <= 0) return;

            const snowHeight = (
                state.isButton
                    ? buttonSettings.maxSnowHeight
                    : maxSnowHeight
            ) * state.amount;

            ctx.save();

            ctx.globalAlpha = 0.9;

            ctx.fillStyle = "#f5f7ff";

            ctx.shadowColor =
                "rgba(220,235,255,0.35)";

            ctx.shadowBlur = 3;

            ctx.beginPath();

            ctx.moveTo(left, rect.y + 1);

            // Create an uneven natural snow surface

            const steps = 32;

            for (let i = 0; i <= steps; i++) {

                const ratio = i / steps;

                const x =
                    left + ratio * snowWidth;

                const edgeFade = Math.min(
                    1,
                    ratio * 8,
                    (1 - ratio) * 8
                );

                const wave =
                    0.72 +
                    Math.sin(i * 1.7 + state.seed) * 0.18 +
                    Math.sin(i * 0.43) * 0.10;

                const y =
                    rect.y -
                    snowHeight * wave * edgeFade;

                ctx.lineTo(x, y);

            }

            ctx.lineTo(
                left + snowWidth,
                rect.y + 1
            );

            ctx.closePath();

            ctx.fill();

            ctx.restore();

        }


        // Break accumulated snow into particles

        function releaseSnow(rect, state) {

            if (state.amount <= 0.02) {

                state.amount = 0;
                return;

            }

            const count = Math.ceil(

                (
                    state.isButton
                        ? buttonSettings.particleCount
                        : particleCount
                ) * state.amount

            );

            const releaseHeight = state.isButton
                ? buttonSettings.maxSnowHeight
                : maxSnowHeight;


            for (let i = 0; i < count; i++) {

                particles.push({

                    x: rect.x +
                        random(5, Math.max(5, rect.width - 5)),

                    y: rect.y - random(0, releaseHeight),

                    vx: random(-65, 65),

                    vy: random(-25, 45),

                    size: random(
                        minParticleSize,
                        maxParticleSize
                    ),

                    opacity: random(0.5, 1),

                    age: 0,

                    lifetime: particleLifetime *
                        random(0.65, 1)

                });

            }

            // Limit total active particles

            if (particles.length > 600) {

                particles = particles.slice(-600);

            }

            state.amount = 0;

        }


        // Draw falling snow clusters

        function updateParticles(delta) {

            const dt = delta / 1000;

            particles = particles.filter(particle => {

                particle.age += delta;

                if (
                    particle.age >= particle.lifetime
                ) {
                    return false;
                }

                particle.vy += gravity * dt;

                particle.x += particle.vx * dt;

                particle.y += particle.vy * dt;

                if (
                    particle.y > height + 10 ||
                    particle.x < -50 ||
                    particle.x > width + 50
                ) {
                    return false;
                }

                const fade = Math.min(
                    1,
                    (particle.lifetime - particle.age)
                    / 400
                );

                ctx.fillStyle =
                    `rgba(255,255,255,${particle.opacity * fade})`;

                ctx.beginPath();

                ctx.arc(
                    particle.x,
                    particle.y,
                    particle.size,
                    0,
                    Math.PI * 2
                );

                ctx.fill();

                return true;

            });

        }


        // Detect cards independently of their layout

        function updateCards(delta) {

            // Marked homepage cards, including the testimony form
            const cards = Array.from(
                (document.querySelector("main") || document).querySelectorAll(selector)
            );

            // New buttons, including the Admin button
            // which may be outside the hero DOM.
            const buttons = buttonSettings.enabled
                ? Array.from(
                    document.querySelectorAll(buttonSelector)
                )
                : [];

            const targets = new Set([
                ...cards,
                ...buttons
            ]);

            const canvasRect =
                canvas.getBoundingClientRect();


            // Remove elements that no longer exist
            for (const element of cardStates.keys()) {

                if (!targets.has(element)) {

                    cardStates.delete(element);

                }

            }


            targets.forEach(element => {

                const isButton =
                    element.matches(buttonSelector);

                const rect = getCardRect(
                    element,
                    canvasRect
                );


                // Ignore hidden elements
                if (
                    rect.width <= 0 ||
                    rect.height <= 0
                ) {
                    return;
                }


                // Keep accumulation within the hero
                if (
                    rect.x + rect.width <= 0 ||
                    rect.x >= width ||
                    rect.y + rect.height <= 0 ||
                    rect.y >= height
                ) {

                    if (isButton) {
                        cardStates.delete(element);
                    }

                    return;
                }


                // Initialize independent target state
                if (!cardStates.has(element)) {

                    cardStates.set(
                        element,
                        createTargetState(isButton, rect)
                    );

                }

                const state = cardStates.get(element);


                // =====================================
                // BUTTON ACCUMULATION
                // =====================================

                if (isButton) {

                    // Wait for randomized start time
                    if (state.delayRemaining > 0) {

                        state.delayRemaining -= delta;

                    } else {

                        // Gradually build snow
                        state.amount = Math.min(

                            1,

                            state.amount +
                            delta /
                            Math.max(1, state.buildDuration)

                        );

                    }

                    drawSnowCap(rect, state);

                    state.previousRect = rect;

                    return;

                }


                // =====================================
                // EXISTING VERSE CARD ACCUMULATION
                // =====================================

                const hovered =
                    window.matchMedia("(hover: hover)").matches &&
                    element.matches(":hover");


                if (hovered && !state.hovered) {

                    releaseSnow(
                        state.previousRect || rect,
                        state
                    );

                }

                state.hovered = hovered;


                if (!hovered) {

                    state.amount = Math.min(

                        1,

                        state.amount +
                        delta /
                        Math.max(1, accumulationTime)

                    );

                    drawSnowCap(rect, state);

                }

                state.previousRect = rect;

            });

        }


        function handleButtonClick(event) {

            if (
                disposed ||
                reducedMotion.matches ||
                !buttonSettings.enabled
            ) {
                return;
            }

            const target = event.target;

            if (!(target instanceof Element)) {
                return;
            }

            const button =
                target.closest(buttonSelector);

            if (!button) return;


            const state = cardStates.get(button);

            if (!state || !state.isButton) return;


            const canvasRect =
                canvas.getBoundingClientRect();

            const rect = getCardRect(
                button,
                canvasRect
            );


            // Release the accumulated snow
            releaseSnow(rect, state);


            // Start a new randomized cycle
            restartButtonAccumulation(state);

        }


        // Main animation loop

        function animate(timestamp) {

            animationId = null;

            if (
                disposed ||
                document.hidden ||
                reducedMotion.matches
            ) {
                return;
            }

            const delta = lastTime === null

                ? 0

                : Math.min(
                    timestamp - lastTime,
                    50
                );

            lastTime = timestamp;

            ctx.clearRect(
                0,
                0,
                width,
                height
            );

            // Keep the viewport overlay above the homepage, not the footer.
            const footer = document.querySelector("footer");
            const canvasRect = canvas.getBoundingClientRect();
            const bottom = footer
                ? Math.max(0, Math.min(height, footer.getBoundingClientRect().top - canvasRect.top))
                : height;

            ctx.save();
            ctx.beginPath();
            ctx.rect(0, 0, width, bottom);
            ctx.clip();
            updateCards(delta);
            updateParticles(delta);
            ctx.restore();

            animationId =
                requestAnimationFrame(animate);

        }


        // Start animation

        function startAnimation() {

            if (
                disposed ||
                animationId !== null ||
                document.hidden ||
                reducedMotion.matches
            ) {
                return;
            }

            lastTime = null;

            animationId =
                requestAnimationFrame(animate);

        }


        // Stop animation

        function stopAnimation() {

            if (animationId !== null) {

                cancelAnimationFrame(animationId);

                animationId = null;

            }

            lastTime = null;

        }


        // Pause when browser tab is hidden

        function handleVisibilityChange() {

            if (document.hidden) {

                stopAnimation();

            } else {

                startAnimation();

            }

        }


        // Accessibility support

        function handleMotionChange() {

            if (reducedMotion.matches) {

                stopAnimation();

                particles = [];

                cardStates.clear();

                ctx.clearRect(
                    0, 0, width, height
                );

            } else {

                resizeCanvas();

                startAnimation();

            }

        }


        // Observe hero size changes

        const resizeObserver =
            new ResizeObserver(resizeCanvas);

        resizeObserver.observe(layer);


        document.addEventListener(
            "visibilitychange",
            handleVisibilityChange
        );

        document.addEventListener(
            "click",
            handleButtonClick,
            true
        );

        reducedMotion.addEventListener(
            "change",
            handleMotionChange
        );


        // Initialize

        resizeCanvas();

        startAnimation();


        // Complete cleanup when disabled

        return () => {

            disposed = true;

            stopAnimation();

            resizeObserver.disconnect();

            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange
            );

            document.removeEventListener(
                "click",
                handleButtonClick,
                true
            );

            reducedMotion.removeEventListener(
                "change",
                handleMotionChange
            );

            particles = [];

            cardStates.clear();

            ctx.clearRect(
                0, 0, width, height
            );

        };

    }, [settings]);


    if (typeof document === "undefined") return null;

    return createPortal(

        <div
            className={styles.accumulationLayer}
            aria-hidden="true"
        >

            <canvas
                ref={canvasRef}
                className={styles.accumulationCanvas}
            />

        </div>,

        document.body

    );

}
