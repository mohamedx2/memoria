import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import { Fetcher } from './utils/fetcher.js';
import { Parser } from './core/parser.js';
import { Formatter } from './core/formatter.js';
import { CacheManager } from './cache/manager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;
const cache = new CacheManager();

// Middleware
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

/**
 * @api {get} /api/capture Capture and parse a URL
 */
app.get('/api/capture', async (req, res) => {
    const { url, format = 'markdown', noCache = 'false' } = req.query;

    if (!url) {
        return res.status(400).json({ error: 'URL is required' });
    }

    try {
        let html;
        const useCache = noCache !== 'true';

        if (useCache) {
            html = await cache.get(url);
        }

        if (!html) {
            html = await Fetcher.fetch(url);
            if (useCache) {
                await cache.set(url, html);
            }
        }

        const parsedData = Parser.parse(html, url);
        let output;

        switch (format.toLowerCase()) {
            case 'json':
                output = parsedData; // Return as object
                break;
            case 'text':
                output = { content: Formatter.toText(parsedData) };
                break;
            case 'markdown':
            default:
                output = { content: Formatter.toMarkdown(parsedData) };
                break;
        }

        res.json({
            success: true,
            data: output,
            title: parsedData.title,
            url: url
        });

    } catch (error) {
        console.error(`API Error: ${error.message}`);
        res.status(500).json({ success: false, error: error.message });
    }
});

app.listen(port, () => {
    console.log(`🚀 Mémoria SaaS running at http://localhost:${port}`);
});
