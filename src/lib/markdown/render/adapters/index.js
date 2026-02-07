import { juejinAdapter } from './juejin';
import { wechatAdapter } from './wechat';
import { zhihuAdapter } from './zhihu';
const htmlAdapter = {
    id: 'html',
    name: 'HTML',
    getPlugins: () => [],
};
const adapters = {
    html: htmlAdapter,
    wechat: wechatAdapter,
    zhihu: zhihuAdapter,
    juejin: juejinAdapter,
};
export function getAdapterPlugins(platform, options) {
    return adapters[platform].getPlugins(options);
}
export { platforms } from './types';
