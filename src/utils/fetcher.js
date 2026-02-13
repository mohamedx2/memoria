import axios from 'axios';

/**
 * Fetcher handles network requests with basic error handling.
 */
export class Fetcher {
    /**
     * Fetch HTML content from a URL.
     * @param {string} url 
     * @returns {Promise<string>}
     */
    static async fetch(url) {
        try {
            const response = await axios.get(url, {
                headers: {
                    'User-Agent': 'Memoria/1.0 (CLI Tool; Readability Engine)'
                },
                timeout: 10000
            });
            return response.data;
        } catch (error) {
            if (error.response) {
                throw new Error(`Failed to fetch ${url}: HTTP ${error.response.status}`);
            } else if (error.request) {
                throw new Error(`Failed to fetch ${url}: No response received`);
            } else {
                throw new Error(`Failed to fetch ${url}: ${error.message}`);
            }
        }
    }
}
