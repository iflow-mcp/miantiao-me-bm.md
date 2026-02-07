import rehypeParse from 'rehype-parse';
import { unified } from 'unified';
import { SKIP, visit } from 'unist-util-visit';
// SVG 解析器，将 SVG 字符串转换为 HAST 节点
const svgParser = unified().use(rehypeParse, { fragment: true });
/**
 * 检测是否为指定语言的代码块
 */
export function isCodeBlock(node, languageId) {
    if (node.tagName !== 'pre')
        return false;
    const code = node.children.find((c) => c.type === 'element' && c.tagName === 'code');
    if (!code)
        return false;
    const className = Array.isArray(code.properties?.className)
        ? code.properties.className
        : [];
    return className.some(c => typeof c === 'string' && c.includes(languageId));
}
/**
 * 从 pre 元素中提取文本内容
 */
export function extractText(pre) {
    const code = pre.children.find((c) => c.type === 'element' && c.tagName === 'code');
    if (!code)
        return '';
    return code.children
        .filter((c) => c.type === 'text')
        .map(c => c.value)
        .join('');
}
/**
 * 解析 SVG 字符串为 HAST Element
 */
export function parseSvg(svg) {
    const parsed = svgParser.parse(svg);
    const svgNode = parsed.children.find((c) => c.type === 'element' && c.tagName === 'svg');
    if (!svgNode) {
        throw new Error('Failed to parse SVG: no svg element in parsed result');
    }
    return svgNode;
}
/**
 * 创建错误状态的 figure 元素
 */
export function createErrorFigure(figureClassName, errorMessage, code) {
    return {
        type: 'element',
        tagName: 'figure',
        properties: {
            'className': [figureClassName, `${figureClassName}-error`],
            'data-error': errorMessage,
        },
        children: [
            {
                type: 'element',
                tagName: 'pre',
                properties: { className: [`${figureClassName.replace('figure-', '')}-error`] },
                children: [
                    {
                        type: 'element',
                        tagName: 'code',
                        properties: {},
                        children: [{ type: 'text', value: code }],
                    },
                ],
            },
        ],
    };
}
/**
 * 创建成功状态的 figure 元素
 */
export function createFigure(figureClassName, svgNode) {
    return {
        type: 'element',
        tagName: 'figure',
        properties: { className: [figureClassName] },
        children: [svgNode],
    };
}
/**
 * 创建通用的 SVG 渲染 rehype 插件
 */
export function createSvgRendererPlugin(config) {
    const { languageId, figureClassName, render, extractSvg, adjustSvgStyle } = config;
    return (options = {}) => {
        const transformer = async (tree) => {
            const tasks = [];
            visit(tree, 'element', (node, index, parent) => {
                if (!parent || typeof index !== 'number')
                    return;
                if (!isCodeBlock(node, languageId))
                    return;
                const code = extractText(node);
                if (!code.trim())
                    return;
                tasks.push({ parent: parent, index, code });
                return SKIP;
            });
            if (tasks.length === 0) {
                return;
            }
            await Promise.all(tasks.map(async ({ parent, index, code }) => {
                try {
                    const svgRaw = await render(code, options);
                    const svg = extractSvg ? extractSvg(svgRaw) : svgRaw;
                    const svgNode = parseSvg(svg);
                    if (adjustSvgStyle) {
                        adjustSvgStyle(svgNode);
                    }
                    parent.children.splice(index, 1, createFigure(figureClassName, svgNode));
                }
                catch (error) {
                    console.error(`${languageId} render error:`, error);
                    const errorMessage = error instanceof Error ? error.message : 'Render failed';
                    parent.children.splice(index, 1, createErrorFigure(figureClassName, errorMessage, code));
                }
            }));
        };
        return transformer;
    };
}
