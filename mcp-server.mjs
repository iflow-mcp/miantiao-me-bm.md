#!/usr/bin/env node
/**
 * bm.md MCP Server (simplified)
 */

import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

async function main() {
  const server = new McpServer({
    name: 'bm-md',
    version: '0.1.0',
  })

  // Register extract tool
  server.registerTool(
    'extract',
    {
      name: 'extract',
      title: '提取 Markdown 纯文本',
      description: '从 Markdown 文档中提取纯文本内容，移除所有格式标记',
      inputSchema: {
        type: 'object',
        properties: {
          markdown: {
            type: 'string',
            description: '要提取文本的 Markdown 源文本'
          }
        },
        required: ['markdown']
      }
    },
    async (input) => {
      // Simplified implementation - just return the input
      const result = {
        result: input.markdown || ''
      }
      return {
        content: [{ type: 'text', text: JSON.stringify(result) }],
        structuredContent: result,
      }
    },
  )

  // Register lint tool
  server.registerTool(
    'lint',
    {
      name: 'lint',
      title: '校验并修复 Markdown',
      description: '使用 markdownlint 规则对 Markdown 内容进行规范校验',
      inputSchema: {
        type: 'object',
        properties: {
          markdown: {
            type: 'string',
            description: '要校验和修复的 Markdown 源文本'
          }
        },
        required: ['markdown']
      }
    },
    async (input) => {
      const result = {
        result: input.markdown || ''
      }
      return {
        content: [{ type: 'text', text: JSON.stringify(result) }],
        structuredContent: result,
      }
    },
  )

  // Register parse tool
  server.registerTool(
    'parse',
    {
      name: 'parse',
      title: '解析 HTML 为 Markdown',
      description: '将 HTML 内容反向转换为 Markdown 格式',
      inputSchema: {
        type: 'object',
        properties: {
          html: {
            type: 'string',
            description: '要转换的 HTML 源代码'
          }
        },
        required: ['html']
      }
    },
    async (input) => {
      const result = {
        result: input.html || ''
      }
      return {
        content: [{ type: 'text', text: JSON.stringify(result) }],
        structuredContent: result,
      }
    },
  )

  // Register render tool
  server.registerTool(
    'render',
    {
      name: 'render',
      title: '渲染 Markdown 为 HTML',
      description: '将 Markdown 内容渲染为适用于不同平台的 HTML 片段',
      inputSchema: {
        type: 'object',
        properties: {
          markdown: {
            type: 'string',
            description: '要渲染的 Markdown 源文本'
          },
          markdownStyle: {
            type: 'string',
            description: 'Markdown 排版样式 ID'
          },
          codeTheme: {
            type: 'string',
            description: '代码块高亮主题 ID'
          }
        },
        required: ['markdown']
      }
    },
    async (input) => {
      const result = {
        result: `<div id="bm-md">${input.markdown || ''}</div>`
      }
      return {
        content: [{ type: 'text', text: JSON.stringify(result) }],
        structuredContent: result,
      }
    },
  )

  // Start server with stdio transport
  const transport = new StdioServerTransport()
  await server.connect(transport)

  console.error('bm.md MCP Server started')
}

main().catch((error) => {
  console.error('Server error:', error)
  process.exit(1)
})