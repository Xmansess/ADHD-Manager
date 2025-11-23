import { useState, useEffect, useRef } from 'react';

// This hook handles data synchronization.
// It tries to fetch/save to the server endpoint /api/data/:key
// If the server isn't reachable (e.g. dev mode without backend), it falls back to localStorage.

export function useStorage<T>(key: string, initialValue: T) {
    // Initialize state with initialValue immediately so UI renders
    const [data, setData] = useState<T>(initialValue);
    const [isLoaded, setIsLoaded] = useState(false);
    const isFirstRender = useRef(true);

    // 1. Load Data on Mount
    useEffect(() => {
        const loadData = async () => {
            let loaded = false;
            try {
                // Try fetching from server
                const response = await fetch(`/api/data/${key}`);
                if (response.ok) {
                    const serverData = await response.json();
                    if (serverData !== null && serverData !== undefined) {
                        setData(serverData);
                        loaded = true;
                    }
                }
            } catch (e) {
                // Ignore network errors, proceed to local storage
            }

            if (!loaded) {
                // Fallback to LocalStorage
                try {
                    const localData = localStorage.getItem(key);
                    if (localData) {
                        const parsed = JSON.parse(localData);
                        if (parsed !== null && parsed !== undefined) {
                            setData(parsed);
                        }
                    }
                } catch (e) {
                    console.error("Local storage parse error", e);
                }
            }
            setIsLoaded(true);
        };

        loadData();
    }, [key]);

    // 2. Save Data on Change (Debounced)
    useEffect(() => {
        // Skip saving the initial default state if we haven't finished loading existing data yet
        if (!isLoaded && isFirstRender.current) return;
        
        // Skip first render effect to avoid overwriting DB with defaults immediately
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const handler = setTimeout(async () => {
            // Save to LocalStorage (Always do this as backup/cache)
            localStorage.setItem(key, JSON.stringify(data));

            // Try saving to Server
            try {
                await fetch(`/api/data/${key}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
            } catch (e) {
                // Server save failed (offline or no backend), that's okay, we have local storage
            }
        }, 1000); // 1 second debounce to prevent spamming server

        return () => clearTimeout(handler);
    }, [data, key, isLoaded]);

    return [data, setData, isLoaded] as const;
}