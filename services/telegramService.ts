
import { Task, Column, BudgetState, Transaction, Habit, HabitCompletions } from '../types';

const BOT_TOKEN = '8142759129:AAGJkOW_4_Pbx7Cx5FXfxJ5ekwOqpTvEoMk';
const CHANNEL_ID = '-5031858614';
const TELEGRAM_API = `https://api.telegram.org/bot${BOT_TOKEN}`;
// CORS Proxy is required for browser-to-Telegram communication
const CORS_PROXY = 'https://corsproxy.io/?';

export interface BackupData {
    tasks: Task[];
    columns: Column[];
    budgetState: BudgetState;
    transactions: Transaction[];
    habits: Habit[];
    habitCompletions: HabitCompletions;
    theme: string;
    timestamp: number;
}

export const telegramService = {
    // 1. Upload Backup File
    uploadBackup: async (data: BackupData): Promise<number | null> => {
        try {
            const jsonString = JSON.stringify(data, null, 2);
            const blob = new Blob([jsonString], { type: 'application/json' });
            const formData = new FormData();
            
            const fileName = `backup_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
            
            formData.append('chat_id', CHANNEL_ID);
            formData.append('document', blob, fileName);
            formData.append('caption', `Auto-backup: ${new Date().toLocaleString()}`);

            const targetUrl = `${TELEGRAM_API}/sendDocument`;
            
            // Use proxy and encode URL
            const response = await fetch(`${CORS_PROXY}${encodeURIComponent(targetUrl)}`, {
                method: 'POST',
                body: formData
            });

            const result = await response.json();
            if (result.ok) {
                return result.result.message_id;
            } else {
                console.error('Telegram Upload Error:', result);
                return null;
            }
        } catch (error) {
            console.error('Network Error uploading to Telegram:', error);
            return null;
        }
    },

    // 2. Pin Message
    pinMessage: async (messageId: number): Promise<boolean> => {
        try {
            const targetUrl = `${TELEGRAM_API}/pinChatMessage`;
            const response = await fetch(`${CORS_PROXY}${encodeURIComponent(targetUrl)}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: CHANNEL_ID,
                    message_id: messageId,
                    disable_notification: true
                })
            });
            const result = await response.json();
            return result.ok;
        } catch (error) {
            console.error('Error pinning message:', error);
            return false;
        }
    },

    // 3. Get Latest Backup (from Pinned Message)
    getLatestBackup: async (): Promise<BackupData | null> => {
        try {
            // Get Chat info to find pinned message
            const chatUrl = `${TELEGRAM_API}/getChat?chat_id=${CHANNEL_ID}`;
            const chatResponse = await fetch(`${CORS_PROXY}${encodeURIComponent(chatUrl)}`);
            const chatResult = await chatResponse.json();

            if (!chatResult.ok || !chatResult.result.pinned_message || !chatResult.result.pinned_message.document) {
                console.log('No pinned backup found.');
                return null;
            }

            const fileId = chatResult.result.pinned_message.document.file_id;

            // Get File Path
            const fileUrl = `${TELEGRAM_API}/getFile?file_id=${fileId}`;
            const fileResponse = await fetch(`${CORS_PROXY}${encodeURIComponent(fileUrl)}`);
            const fileResult = await fileResponse.json();

            if (!fileResult.ok) return null;

            const filePath = fileResult.result.file_path;
            
            // Download File Content
            const downloadUrl = `https://api.telegram.org/file/bot${BOT_TOKEN}/${filePath}`;
            const contentResponse = await fetch(`${CORS_PROXY}${encodeURIComponent(downloadUrl)}`);
            const jsonData = await contentResponse.json();

            return jsonData as BackupData;

        } catch (error) {
            console.error('Error fetching backup from Telegram:', error);
            return null;
        }
    }
};
