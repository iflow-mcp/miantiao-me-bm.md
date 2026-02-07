import { renderMermaid, THEMES } from 'beautiful-mermaid';
import { createSvgRendererPlugin } from './rehype-svg-renderer';
function isValidTheme(theme) {
    return theme !== '' && theme in THEMES;
}
/**
 * 调整 SVG 节点的样式：设置 min-width: 100%，移除固定宽度
 */
function adjustSvgStyle(svgNode) {
    const props = svgNode.properties || {};
    const existingStyle = typeof props.style === 'string' ? props.style : '';
    delete props.width;
    props.style = existingStyle
        ? `${existingStyle};min-width:100%;max-width:unset;`
        : 'min-width:100%';
    svgNode.properties = props;
}
const rehypeMermaid = createSvgRendererPlugin({
    languageId: 'mermaid',
    figureClassName: 'figure-mermaid',
    render: async (code, options) => {
        const themeColors = options.theme && isValidTheme(options.theme)
            ? THEMES[options.theme]
            : undefined;
        return renderMermaid(code, themeColors);
    },
    adjustSvgStyle,
});
export default rehypeMermaid;
