#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import path from 'path';
import fs from 'fs-extra';
import { Fetcher } from './utils/fetcher.js';
import { Parser } from './core/parser.js';
import { Formatter } from './core/formatter.js';
import { CacheManager } from './cache/manager.js';

const program = new Command();
const cache = new CacheManager();

program
    .name('memoria')
    .description('L’Archiveur de l’Instant T - CLI web capture tool')
    .version('1.0.0')
    .argument('[url]', 'The URL to capture')
    .option('-f, --format <type>', 'Output format: markdown, text, json', 'markdown')
    .option('-o, --output <file>', 'Save output to a file')
    .option('--offline', 'Use cached version only')
    .option('--no-cache', 'Bypass cache')
    .option('--verbose', 'Enable verbose logging')
    .action(async (url, options) => {
        try {
            if (!url) {
                program.help();
                return;
            }

            // Handle cache clear command (if we want to support it as a subcommand or argument)
            if (url === 'cache' && process.argv.includes('clear')) {
                await cache.clear();
                console.log(chalk.green('✔ Cache cleared successfully.'));
                return;
            }

            let html;
            const useCache = options.cache !== false;

            if (options.offline) {
                html = await cache.get(url);
                if (!html) {
                    console.error(chalk.red(`✘ Error: URL not found in cache and --offline flag is set.`));
                    process.exit(1);
                }
                if (options.verbose) console.log(chalk.blue('ℹ Loading from cache...'));
            } else {
                if (useCache) {
                    html = await cache.get(url);
                }

                if (!html) {
                    if (options.verbose) console.log(chalk.blue(`ℹ Fetching ${url}...`));
                    html = await Fetcher.fetch(url);
                    if (useCache) {
                        await cache.set(url, html);
                    }
                } else if (options.verbose) {
                    console.log(chalk.blue('ℹ Loading from cache (use --no-cache to bypass)...'));
                }
            }

            const parsedData = Parser.parse(html, url);
            let output;

            switch (options.format.toLowerCase()) {
                case 'json':
                    output = Formatter.toJson(parsedData);
                    break;
                case 'text':
                    output = Formatter.toText(parsedData);
                    break;
                case 'markdown':
                default:
                    output = Formatter.toMarkdown(parsedData);
                    break;
            }

            if (options.output) {
                const outputPath = path.resolve(options.output);
                await fs.writeFile(outputPath, output, 'utf-8');
                console.log(chalk.green(`✔ Content saved to ${outputPath}`));
            } else {
                console.log(output);
            }

        } catch (error) {
            console.error(chalk.red(`✘ Error: ${error.message}`));
            if (options.verbose) console.error(error);
            process.exit(1);
        }
    });

// Handle "cache clear" specifically if it's treated as a subcommand
program
    .command('cache')
    .description('Manage the cache')
    .argument('<action>', 'Action: clear')
    .action(async (action) => {
        if (action === 'clear') {
            await cache.clear();
            console.log(chalk.green('✔ Cache cleared successfully.'));
        } else {
            console.error(chalk.red(`✘ Unknown cache action: ${action}`));
        }
    });

program.parse();
