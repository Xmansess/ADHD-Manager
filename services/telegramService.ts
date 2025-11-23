import { Task, TaskStatus } from '../types';

const BOT_TOKEN = '8142759129:AAGJkOW_4_Pbx7Cx5FXfxJ5ekwOqpTvEoMk';
const PROVIDED_ID = '5031858614'; 

export interface AppData {
    tasks: any[];
    statuses: string[];
    budgetState: any;
    transactions: any[];
    habits: any[];
    habitCompletions: any;
    theme: string;
    timestamp: string;
}

const API_BASE = `https://api.telegram.org/bot${BOT_TOKEN}`;

// Cache the working ID so we don't have to resolve it on every request
let cachedChatId: string | null = null;

/**
 * Robust fetcher for GET requests.
 * Attempts multiple methods to bypass CORS and network restrictions.
 */
const fetchGet = async (url: string): Promise<any> => {
    const errors: string[] = [];

    // Method 1: Direct Fetch
    // Works if CORS is allowed or if running in a non-browser environment
    try {
        const res = await fetch(url);
        // Telegram returns JSON even on 4xx errors (like chat not found), so we try to parse it.
        // We only consider it a "fetch success" if we get a response, regardless of HTTP status code.
        const data = await res.json();
        return data;
    } catch (e) {
        errors.push(`Direct: ${e instanceof Error ? e.message : String(e)}`);
    }

    // Method 2: corsproxy.io
    // A reliable public proxy
    try {
        const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(url)}`;
        const res = await fetch(proxyUrl);
        const data = await res.json();
        return data;
    } catch (e) {
         errors.push(`CorsProxy: ${e instanceof Error ? e.message : String(e)}`);
    }

    // Method 3: allorigins.win
    // Fallback proxy (GET only)
    try {
        // Add timestamp to prevent caching
        const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}&t=${Date.now()}`;
        const res = await fetch(proxyUrl);
        if (!res.ok) throw new Error(`Status ${res.status}`);
        const data = await res.json();
        return data;
    } catch (e) {
        errors.push(`AllOrigins: ${e instanceof Error ? e.message : String(e)}`);
    }

    console.warn('All fetch attempts failed. Errors:', errors);
    throw new Error('Network request failed via direct and proxy methods.');
};

/**
 * Robust fetcher for POST requests (Uploads).
 * Proxies for POST are rarer and less reliable, but we attempt one fallback.
 */
const fetchPost = async (url: string, formData: FormData): Promise<any> => {
    // 1. Try Direct
    try {
        const res = await fetch(url, {
            method: 'POST',
            body: formData
        });
        return await res.json();
    } catch (e) {
        console.warn('Direct POST failed, attempting proxy...', e);
    }

    // 2. Try Proxy: corsproxy.io
    try {
        const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(url)}`;
        const res = await fetch(proxyUrl, {
            method: 'POST',
            body: formData
        });
        return await res.json();
    } catch (e) {
        console.error('Proxy POST also failed', e);
        throw e;
    }
}

// Helper to find which ID format works (-100 prefix, raw, or negative)
const resolveChatId = async (): Promise<string | null> => {
    if (cachedChatId) return cachedChatId;

    // Prioritize -100 prefix as user mentioned "Channel"
    const candidates = [
        `-100${PROVIDED_ID}`, // Standard Channel / Supergroup ID
        PROVIDED_ID,          // Private Chat (User ID)
        `-${PROVIDED_ID}`     // Legacy Group ID
    ];

    console.log('Attempting to resolve Telegram Chat ID...');

    for (const id of candidates) {
        try {
            // Use fetchGet to handle potential CORS on the API check itself
            const data = await fetchGet(`${API_BASE}/getChat?chat_id=${id}`);
            
            if (data && data.ok) {
                console.log(`Telegram Success: Found accessible chat using ID: ${id} (${data.result.type})`);
                cachedChatId = id;
                return id;
            } else {
                // If data is returned but ok is false, the ID is incorrect or bot isn't admin
                const desc = data ? data.description : 'Unknown error';
                console.warn(`Telegram Check Failed for ID ${id}: ${desc}`);
            }
        } catch (e) {
            console.warn(`Network error checking ID ${id}:`, e);
        }
    }

    console.error('Telegram Error: Could not access chat with any known ID format. Ensure Bot is Admin.');
    return null;
};

export const telegramService = {
    async getLatestBackup(): Promise<AppData | null> {
        try {
            const chatId = await resolveChatId();
            if (!chatId) return null;

            const chatData = await fetchGet(`${API_BASE}/getChat?chat_id=${chatId}`);

            if (!chatData || !chatData.ok || !chatData.result.pinned_message) {
                console.log('No pinned message found in Telegram chat. Assuming fresh start.');
                return null;
            }

            const pinnedMsg = chatData.result.pinned_message;
            if (!pinnedMsg.document) {
                console.warn('Pinned message exists but is not a document.');
                return null;
            }

            // Get File Path
            const fileId = pinnedMsg.document.file_id;
            const fileData = await fetchGet(`${API_BASE}/getFile?file_id=${fileId}`);

            if (!fileData || !fileData.ok) {
                throw new Error('Failed to get file path');
            }

            const filePath = fileData.result.file_path;
            const downloadUrl = `https://api.telegram.org/file/bot${BOT_TOKEN}/${filePath}`;

            // Download File Content using robust fetcher
            const jsonContent = await fetchGet(downloadUrl);

            return jsonContent as AppData;

        } catch (error) {
            console.error('Telegram Sync Download Error:', error);
            return null;
        }
    },

    async uploadBackup(data: AppData): Promise<boolean> {
        try {
            const chatId = await resolveChatId();
            if (!chatId) return false;

            const jsonString = JSON.stringify(data, null, 2);
            const blob = new Blob([jsonString], { type: 'application/json' });
            
            const formData = new FormData();
            formData.append('chat_id', chatId);
            formData.append('document', blob, `adhd_manager_backup_${Date.now()}.json`);
            formData.append('caption', `Auto-Backup: ${new Date().toLocaleString()}`);

            // Use robust fetchPost
            const sendData = await fetchPost(`${API_BASE}/sendDocument`, formData);

            if (!sendData.ok) {
                console.error('Telegram Send Failed:', JSON.stringify(sendData));
                return false;
            }

            const messageId = sendData.result.message_id;

            // Pin the message - logic is simpler for POST JSON
            // We use standard fetch here as JSON bodies are easier for proxies if needed, 
            // but pinning is less critical than saving.
            const pinUrl = `${API_BASE}/pinChatMessage`;
            try {
                 await fetch(pinUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        chat_id: chatId,
                        message_id: messageId,
                        disable_notification: true
                    })
                });
            } catch(e) {
                 // Try proxy for pin if direct fail
                 await fetch(`https://corsproxy.io/?${encodeURIComponent(pinUrl)}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        chat_id: chatId,
                        message_id: messageId,
                        disable_notification: true
                    })
                }).catch(err => console.warn("Failed to pin message via proxy", err));
            }
            
            return true;
        } catch (error) {
            console.error('Telegram Sync Upload Error:', error);
            return false;
        }
    }
};