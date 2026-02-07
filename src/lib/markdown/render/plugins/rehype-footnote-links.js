import { visit } from 'unist-util-visit';
const rehypeFootnoteLinks = (options = {}) => {
    const { referenceTitle = 'References' } = options;
    return (tree) => {
        const links = [];
        const seenUrls = new Set();
        let counter = 1;
        visit(tree, 'element', (node, index, parent) => {
            if (node.tagName !== 'a' || !node.properties?.href) {
                return;
            }
            const href = String(node.properties.href);
            if (!href.startsWith('http://') && !href.startsWith('https://')) {
                return;
            }
            if (seenUrls.has(href)) {
                const existingLink = links.find(l => l.href === href);
                if (existingLink && parent && typeof index === 'number') {
                    const sup = {
                        type: 'element',
                        tagName: 'sup',
                        properties: { className: ['footnote-ref'] },
                        children: [{ type: 'text', value: `[${existingLink.id}]` }],
                    };
                    parent.children.splice(index + 1, 0, sup);
                }
                return;
            }
            const text = extractText(node);
            const id = counter++;
            links.push({ id, href, text });
            seenUrls.add(href);
            if (parent && typeof index === 'number') {
                const sup = {
                    type: 'element',
                    tagName: 'sup',
                    properties: { className: ['footnote-ref'] },
                    children: [{ type: 'text', value: `[${id}]` }],
                };
                parent.children.splice(index + 1, 0, sup);
            }
        });
        if (links.length === 0) {
            return;
        }
        const footnoteSection = {
            type: 'element',
            tagName: 'section',
            properties: { className: ['footnotes'], dataFootnotes: '' },
            children: [
                {
                    type: 'element',
                    tagName: 'h4',
                    properties: {},
                    children: [{ type: 'text', value: referenceTitle }],
                },
                {
                    type: 'element',
                    tagName: 'ol',
                    properties: {},
                    children: links.map(link => ({
                        type: 'element',
                        tagName: 'li',
                        properties: { id: `user-content-fn-${link.id}` },
                        children: [
                            {
                                type: 'element',
                                tagName: 'span',
                                properties: {},
                                children: [{ type: 'text', value: `${link.text}: ` }],
                            },
                            {
                                type: 'element',
                                tagName: 'a',
                                properties: { href: link.href },
                                children: [{ type: 'text', value: link.href }],
                            },
                        ],
                    })),
                },
            ],
        };
        tree.children.push(footnoteSection);
    };
};
function extractText(node) {
    const texts = [];
    function walk(n) {
        if (n.type === 'text') {
            texts.push(n.value);
        }
        else if (n.type === 'element' && n.children) {
            for (const child of n.children) {
                if (child.type === 'text' || child.type === 'element') {
                    walk(child);
                }
            }
        }
    }
    walk(node);
    return texts.join('').trim() || node.properties?.href?.toString() || '';
}
export default rehypeFootnoteLinks;
