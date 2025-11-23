import React, { useEffect, useRef, useCallback } from 'react';

declare global {
    interface Window {
        confetti: (options: any) => void;
    }
}

interface ConfettiProps {
    fire: boolean;
    onDone: () => void;
}

export const Confetti: React.FC<ConfettiProps> = ({ fire, onDone }) => {
    const firedRef = useRef(false);

    const fireConfetti = useCallback(() => {
        const duration = 2 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

        function randomInRange(min: number, max: number) {
            return Math.random() * (max - min) + min;
        }

        const interval: number = window.setInterval(function() {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                clearInterval(interval);
                onDone();
                firedRef.current = false;
                return;
            }

            const particleCount = 50 * (timeLeft / duration);
            window.confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
            window.confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
        }, 250);
    }, [onDone]);

    useEffect(() => {
        if (fire && !firedRef.current) {
            firedRef.current = true;
            fireConfetti();
        }
    }, [fire, fireConfetti]);

    return null;
};