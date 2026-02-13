import path from 'path';
import fs from 'fs-extra';
import crypto from 'crypto';
import os from 'os';

/**
 * CacheManager handles file-based caching for fetched HTML and parsed data.
 */
export class CacheManager {
    constructor() {
        this.cacheDir = path.join(os.homedir(), '.memoria', 'cache');
        fs.ensureDirSync(this.cacheDir);
    }

    /**
     * Generate a hash for a URL.
     * @param {string} url 
     * @returns {string}
     */
    _getHash(url) {
        return crypto.createHash('md5').update(url).digest('hex');
    }

    /**
     * Get cached content for a URL.
     * @param {string} url 
     * @returns {Promise<string|null>}
     */
    async get(url) {
        const hash = this._getHash(url);
        const filePath = path.join(this.cacheDir, `${hash}.html`);
        if (await fs.pathExists(filePath)) {
            return fs.readFile(filePath, 'utf-8');
        }
        return null;
    }

    /**
     * Save content to cache.
     * @param {string} url 
     * @param {string} html 
     */
    async set(url, html) {
        const hash = this._getHash(url);
        const filePath = path.join(this.cacheDir, `${hash}.html`);
        await fs.writeFile(filePath, html, 'utf-8');
    }

    /**
     * Clear all cache files.
     */
    async clear() {
        await fs.emptyDir(this.cacheDir);
    }
}
