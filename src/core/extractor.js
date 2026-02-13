import * as cheerio from 'cheerio';

/**
 * Extractor handles the heuristic-based detection of main content in a web page.
 */
export class Extractor {
  /**
   * Extract the main content from a cheerio instance.
   * @param {cheerio.CheerioAPI} $ 
   * @returns {cheerio.Cheerio<cheerio.Element>}
   */
  static extract($) {
    // 1. Core removal of definitely irrelevant elements
    $('script, style, nav, footer, aside, .ads, .tracker, header, iframe, noscript').remove();

    // 2. Prioritize <article>
    const article = $('article');
    if (article.length > 0) {
      return article.first();
    }

    // 3. Fallback: Score DOM nodes by text length and density
    let bestNode = $('body');
    let maxScore = 0;

    // We look at major containers
    $('div, main, section').each((i, el) => {
      const $el = $(el);
      const text = $el.text().trim();
      if (!text) return;

      // Simple heuristic: text length * density (avoiding boilerplate)
      // We also penalize nodes with too many links compared to text
      const linkTextLength = $el.find('a').text().length;
      const totalTextLength = text.length;
      const density = (totalTextLength - linkTextLength) / totalTextLength;
      
      const score = totalTextLength * density;

      if (score > maxScore) {
        maxScore = score;
        bestNode = $el;
      }
    });

    return bestNode;
  }
}
