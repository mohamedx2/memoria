import TurndownService from 'turndown';

/**
 * Formatter converts structured data from the Parser into various output formats.
 */
export class Formatter {
    /**
     * Convert structured data to Markdown.
     * @param {Object} data 
     * @returns {string}
     */
    static toMarkdown(data) {
        const turndownService = new TurndownService({
            headingStyle: 'atx',
            hr: '---',
            bulletListMarker: '-',
            codeBlockStyle: 'fenced'
        });

        // We use turndown on the cleaned raw HTML for better structure preservation
        // but we can also build it manually from data.content if preferred.
        // Turndown is generally more robust for complex nested structures.
        let markdown = `# ${data.title}\n\n`;
        markdown += `Source: ${data.url}\n\n`;
        markdown += turndownService.turndown(data.rawHtml);

        return markdown;
    }

    /**
     * Convert structured data to Plain Text.
     * @param {Object} data 
     * @returns {string}
     */
    static toText(data) {
        let text = `${data.title.toUpperCase()}\n`;
        text += '='.repeat(data.title.length) + '\n\n';
        text += `Source: ${data.url}\n\n`;

        data.content.forEach(item => {
            if (item.type === 'heading') {
                text += `\n${item.text}\n${'-'.repeat(item.text.length)}\n`;
            } else if (item.type === 'paragraph') {
                text += `\n${item.text}\n`;
            } else if (item.type === 'list') {
                item.items.forEach((li, idx) => {
                    text += `${item.ordered ? `${idx + 1}.` : '-'} ${li}\n`;
                });
            }
        });

        return text;
    }

    /**
     * Convert structured data to JSON.
     * @param {Object} data 
     * @returns {string}
     */
    static toJson(data) {
        const output = {
            title: data.title,
            url: data.url,
            timestamp: new Date().toISOString(),
            content: data.content
        };
        return JSON.stringify(output, null, 2);
    }
}
