# Mémoria — L’Archiveur de l’Instant T

A ultra-light web capture tool that converts complex web pages into clean, minimal textual formats readable in any terminal.

## Features
- **Clean Extraction**: Removes scripts, styles, navs, footers, and ads.
- **Multiple Formats**: Supports Markdown, Plain Text, and JSON.
- **Offline First**: Automatic file-based caching.
- **Heuristic Engine**: Intelligently finds the main content of any page.

## Installation

```bash
# Clone the repository
git clone <repo-url>
cd memoria

# Install dependencies
npm install

# Link the CLI tool globally (optional)
npm link
```

## Usage

```bash
# Capture a page as Markdown (default)
memoria https://example.com

# Capture as Plain Text
memoria https://example.com --format text

# Capture as structured JSON
memoria https://example.com --format json

# Save to a specific file
memoria https://example.com --output article.md

# Use offline mode (reads from cache only)
memoria https://example.com --offline

# Bypass cache
memoria https://example.com --no-cache

# Clear the cache
memoria cache clear
```

## Project Structure
- `src/index.js`: CLI Entry point.
- `src/core/`: Parsing, extraction, and formatting logic.
- `src/cache/`: File-based cache management.
- `src/utils/`: Network request handling.
