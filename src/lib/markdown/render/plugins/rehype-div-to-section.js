import { visit } from 'unist-util-visit';
/**
 * 将 div 标签转换为 section 标签
 */
const rehypeDivToSection = () => {
    return (tree) => {
        visit(tree, 'element', (node) => {
            if (node.tagName === 'div') {
                node.tagName = 'section';
            }
        });
    };
};
export default rehypeDivToSection;
