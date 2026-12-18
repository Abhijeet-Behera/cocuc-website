"use client";

import { useEffect, useRef } from "react";
import styles from "../styles/snowfall.module.css";

export default function Snowfall({ settings }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const layer = canvas.parentElement;

        const hero = document.getElementById(
            "christmas-homepage-snow-area"
        );

        if (!hero || !layer) return;

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        let flakes = [];
        let snowflakeImages = [];
        let imagesLoaded = false;
        let disposed = false;

        let width = 0;
        let height = 0;

        let animationId = null;
        let lastTime = null;

        let mX = -10000;
        let mY = -10000;

        const {
            flakeCount = 400,
            minSize = 18,
            maxSize = 42,
            minOpacity = 0.3,
            maxOpacity = 0.8,
            minSpeed = 0.5,
            maxSpeed = 1.5,
            interactionRadius = 150,
        } = settings || {};

        function random(min, max) {
            return Math.random() * (max - min) + min;
        }
        function updateSnowfallBoundary() {

            const pageRect =
                hero.getBoundingClientRect();

            const layerRect =
                layer.getBoundingClientRect();

            const viewportHeight = layerRect.height;
            const viewportWidth = layerRect.width;

            const clamp = (value, min, max) =>
                Math.min(max, Math.max(min, value));

            const top = clamp(
                pageRect.top - layerRect.top,
                0,
                viewportHeight
            );

            const bottom = clamp(
                pageRect.bottom - layerRect.top,
                0,
                viewportHeight
            );

            const left = clamp(
                pageRect.left - layerRect.left,
                0,
                viewportWidth
            );

            const right = clamp(
                pageRect.right - layerRect.left,
                0,
                viewportWidth
            );

            // Hide snow when the homepage is
            // completely outside the visible screen.

            if (bottom <= top || right <= left) {

                layer.style.clipPath =
                    "inset(100% 0 0 0)";

                return;

            }

            // Restrict snowfall to the homepage.
            // The footer remains outside this area.

            layer.style.clipPath = `inset(
        ${top}px
        ${viewportWidth - right}px
        ${viewportHeight - bottom}px
        ${left}px
    )`;

        }

        function loadImage(src) {
            return new Promise((resolve, reject) => {
                const img = new window.Image();

                img.onload = () => {
                    try {
                        const tempCanvas = document.createElement("canvas");

                        tempCanvas.width = img.naturalWidth;
                        tempCanvas.height = img.naturalHeight;

                        const tempCtx = tempCanvas.getContext("2d");

                        tempCtx.drawImage(img, 0, 0);

                        const imageData = tempCtx.getImageData(
                            0,
                            0,
                            tempCanvas.width,
                            tempCanvas.height
                        );

                        const pixels = imageData.data;

                        // Convert black backgrounds into transparency
                        for (let i = 0; i < pixels.length; i += 4) {

                            const brightness =
                                (pixels[i] +
                                    pixels[i + 1] +
                                    pixels[i + 2]) / 3;

                            const originalAlpha = pixels[i + 3];

                            const opacity = Math.max(
                                0,
                                Math.min(255, (brightness - 20) * 255 / 235)
                            );

                            pixels[i] = 255;
                            pixels[i + 1] = 255;
                            pixels[i + 2] = 255;

                            pixels[i + 3] = Math.round(
                                opacity * originalAlpha / 255
                            );
                        }

                        tempCtx.putImageData(imageData, 0, 0);

                        resolve(tempCanvas);

                    } catch (error) {
                        reject(error);
                    }
                };

                img.onerror = reject;
                img.src = src;
            });
        }

        async function loadSnowflakeAssets() {
            try {

                const [img1, img2] = await Promise.all([
                    loadImage("/christmas/snowflake-1.png"),
                    loadImage("/christmas/snowflake-2.png"),
                ]);

                if (disposed) return;

                snowflakeImages = [img1, img2];
                imagesLoaded = true;

                resizeCanvas();
                startAnimation();

            } catch (error) {

                if (!disposed) {
                    console.error(
                        "Failed to load snowflake images:",
                        error
                    );
                }

            }
        }

        function resetFlake(flake, initial = false) {

            flake.size = random(minSize, maxSize);

            flake.x = Math.random() * width;

            flake.y = initial
                ? Math.random() * height
                : -(flake.size / 2);

            flake.speed = random(minSpeed, maxSpeed);

            flake.velY = flake.speed;
            flake.velX = 0;

            flake.opacity = random(minOpacity, maxOpacity);

            flake.stepSize = Math.random() / 30;
            flake.step = 0;

            flake.image =
                snowflakeImages[
                Math.floor(Math.random() * snowflakeImages.length)
                ];

            flake.rotation = random(0, Math.PI * 2);

            flake.rotationSpeed = random(-0.01, 0.01);

            return flake;
        }

        function initializeFlakes() {
            const count =
                width < 768
                    ? Math.max(1, Math.round(flakeCount * 0.4))
                    : flakeCount;

            flakes = [];

            for (let i = 0; i < count; i++) {
                flakes.push(resetFlake({}, true));
            }
        }

        function resizeCanvas() {
            width = layer.clientWidth;
            height = layer.clientHeight;

            const dpr = Math.min(window.devicePixelRatio || 1, 2);

            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            if (imagesLoaded) {
                initializeFlakes();
            }

            updateSnowfallBoundary();
        }

        function handlePointerMove(event) {
            if (event.pointerType === "touch") {
                resetPointer();
                return;
            }

            const rect = canvas.getBoundingClientRect();
            mX = event.clientX - rect.left;
            mY = event.clientY - rect.top;

            if (mX < 0 || mX > width || mY < 0 || mY > height) {
                resetPointer();
            }
        }

        function resetPointer() {
            mX = -10000;
            mY = -10000;
        }

        function drawSnowflake(flake) {
            if (!flake.image) return;

            const size = flake.size;

            ctx.save();
            ctx.globalAlpha = flake.opacity;
            ctx.translate(flake.x, flake.y);
            ctx.rotate(flake.rotation);

            ctx.drawImage(
                flake.image,
                -size / 2,
                -size / 2,
                size,
                size
            );

            ctx.restore();
        }

        function animate(timestamp) {
            animationId = null;

            if (document.hidden || reducedMotion.matches || !imagesLoaded) {
                return;
            }

            const delta =
                lastTime === null
                    ? 1
                    : Math.min((timestamp - lastTime) / (1000 / 60), 2);

            lastTime = timestamp;

            ctx.clearRect(0, 0, width, height);

            for (let i = 0; i < flakes.length; i++) {
                const flake = flakes[i];

                const dx = flake.x - mX;
                const dy = flake.y - mY;

                const distance = Math.max(1, Math.sqrt(dx * dx + dy * dy));

                if (distance < interactionRadius) {
                    const force = Math.min(
                        2,
                        interactionRadius / (distance * distance) / 2
                    );

                    flake.velX += force * (dx / distance) * delta;
                    flake.velY += force * (dy / distance) * delta;
                } else {
                    flake.velX *= Math.pow(0.98, delta);

                    if (flake.velY <= flake.speed) {
                        flake.velY = flake.speed;
                    }

                    flake.step += 0.05 * delta;
                    flake.velX += Math.cos(flake.step) * flake.stepSize * delta;
                }

                flake.x += flake.velX * delta;
                flake.y += flake.velY * delta;
                flake.rotation += flake.rotationSpeed * delta;

                if (
                    flake.y > height + flake.size ||
                    flake.y < -flake.size ||
                    flake.x > width + flake.size ||
                    flake.x < -flake.size
                ) {
                    resetFlake(flake);
                }

                drawSnowflake(flake);
            }

            animationId = window.requestAnimationFrame(animate);
        }

        function startAnimation() {

            if (
                disposed ||
                animationId !== null ||
                document.hidden ||
                reducedMotion.matches ||
                !imagesLoaded
            ) {
                return;
            }

            lastTime = null;

            animationId =
                window.requestAnimationFrame(animate);

        }

        function stopAnimation() {
            if (animationId !== null) {
                window.cancelAnimationFrame(animationId);
                animationId = null;
            }
            lastTime = null;
        }

        function handleVisibilityChange() {
            if (document.hidden) {
                stopAnimation();
                resetPointer();
            } else {
                startAnimation();
            }
        }

        function handleMotionChange() {
            if (reducedMotion.matches) {
                stopAnimation();
                ctx.clearRect(0, 0, width, height);
            } else {
                startAnimation();
            }
        }

        const resizeObserver = new ResizeObserver(resizeCanvas);
        resizeObserver.observe(layer);

        // Detect changes to the homepage height.

        const pageResizeObserver =
            new ResizeObserver(updateSnowfallBoundary);

        pageResizeObserver.observe(hero);


        // Update snowfall boundaries during scrolling.

        window.addEventListener(
            "scroll",
            updateSnowfallBoundary,
            { passive: true }
        );


        // Update boundaries when the window resizes.

        window.addEventListener(
            "resize",
            updateSnowfallBoundary,
            { passive: true }
        );


        // Set the initial snowfall boundary.

        updateSnowfallBoundary();

        hero.addEventListener("pointermove", handlePointerMove, {
            passive: true,
        });
        hero.addEventListener("pointerleave", resetPointer);

        document.addEventListener("visibilitychange", handleVisibilityChange);
        reducedMotion.addEventListener("change", handleMotionChange);

        loadSnowflakeAssets();

        return () => {
            disposed = true;

            pageResizeObserver.disconnect();

            window.removeEventListener(
                "scroll",
                updateSnowfallBoundary
            );

            window.removeEventListener(
                "resize",
                updateSnowfallBoundary
            );

            stopAnimation();

            resizeObserver.disconnect();

            hero.removeEventListener("pointermove", handlePointerMove);
            hero.removeEventListener("pointerleave", resetPointer);

            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange
            );

            reducedMotion.removeEventListener("change", handleMotionChange);

            flakes = [];
            snowflakeImages = [];
            ctx.clearRect(0, 0, width, height);
        };
    }, [settings]);

    return (
        <div className={styles.snowfallLayer} aria-hidden="true">
            <canvas ref={canvasRef} className={styles.snowfallCanvas} />
        </div>
    );
}