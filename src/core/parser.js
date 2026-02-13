import * as cheerio from 'cheerio';
import { Extractor } from './extractor.js';

/**
 * Parser cleans the extracted content and structures it for formatting.
 */
export class Parser {
    /**
     * Parse HTML into a structured format.
     * @param {string} html 
     * @param {string} url 
     * @returns {Object}
     */
    static parse(html, url) {
        const $ = cheerio.load(html);
        const title = $('title').text() || $('h1').first().text() || 'No Title';
        const mainContent = Extractor.extract($);

        const elements = [];

        // Traverse the main content and pick up semantic blocks
        mainContent.find('h1, h2, h3, h4, h5, h6, p, ul, ol, li, a, img').each((i, el) => {
            const $el = $(el);
            const tagName = el.tagName.toLowerCase();

            if (tagName.startsWith('h')) {
                elements.push({
                    type: 'heading',
                    level: parseInt(tagName.substring(1)),
                    text: $el.text().trim()
                });
            } else if (tagName === 'p') {
                const text = $el.text().trim();
                if (text) elements.push({ type: 'paragraph', text });
            } else if (tagName === 'ul' || tagName === 'ol') {
                const items = [];
                $el.find('li').each((j, li) => {
                    items.push($(li).text().trim());
                });
                elements.push({ type: 'list', ordered: tagName === 'ol', items });
            } else if (tagName === 'a') {
                // Only keep links if they are within a paragraph or list, 
                // but here we just store them as raw elements if they are standalone
                // In practice, we'll likely handle them within paragraph text for Markdown
            }
        });

        return {
            title,
            url,
            content: elements,
            rawHtml: mainContent.html()
        };
    }
}
