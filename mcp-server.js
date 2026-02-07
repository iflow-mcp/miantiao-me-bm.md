#!/usr/bin/env node
/**
 * bm.md MCP Server
 *
 * Model Context Protocol server for Markdown processing
 * Supports: render, parse, extract, lint
 */
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { extract, extractDefinition } from './src/lib/markdown/extract/index.js';
import { lint, lintDefinition } from './src/lib/markdown/lint/index.js';
import { parse, parseDefinition } from './src/lib/markdown/parse/index.js';
import { render, renderDefinition } from './src/lib/markdown/render/index.js';
async function main() {
    const server = new McpServer({
        name: 'bm-md',
        version: '0.1.0',
    });
    // Register extract tool
    server.registerTool(extractDefinition.name, extractDefinition, async (input) => {
        const output = {
            result: await extract(input),
        };
        return {
            content: [{ type: 'text', text: JSON.stringify(output) }],
            structuredContent: output,
        };
    });
    // Register lint tool
    server.registerTool(lintDefinition.name, lintDefinition, async (input) => {
        const output = {
            result: await lint(input),
        };
        return {
            content: [{ type: 'text', text: JSON.stringify(output) }],
            structuredContent: output,
        };
    });
    // Register parse tool
    server.registerTool(parseDefinition.name, parseDefinition, async (input) => {
        const output = {
            result: await parse(input),
        };
        return {
            content: [{ type: 'text', text: JSON.stringify(output) }],
            structuredContent: output,
        };
    });
    // Register render tool
    server.registerTool(renderDefinition.name, renderDefinition, async (input) => {
        const output = {
            result: await render(input),
        };
        return {
            content: [{ type: 'text', text: JSON.stringify(output) }],
            structuredContent: output,
        };
    });
    // Start server with stdio transport
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('bm.md MCP Server started');
}
main().catch((error) => {
    console.error('Server error:', error);
    process.exit(1);
});
