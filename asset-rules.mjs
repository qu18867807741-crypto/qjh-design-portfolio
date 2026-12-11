// 人工核对原图后的归类。照片、徽章中的黄色不能作为整个页面的配色依据。
export const sportsYellowPages = new Set([
  '首页 – 4.png', '首页 – 5.png', '首页 – 7.png',
  '答题完成 – 1.png', '答题完成.png', '打卡地图.png', '路线统计.png',
  '你划我猜.png', '我来比划.png', '我来猜.png', '相册.png',
  '选择路线.png', '游戏结束.png', '知识答题 – 1.png', '知识答题.png',
]);
const villageRootIcons = new Set(['地图.png', '活动.png', '酒店民宿.png', '酒店游玩.png', '美食.png']);
export function assetGroup(project, file) {
  if (project.id === 'zhongkui-village') {
    if (file.startsWith('页面/') || file === '首页 – 3.jpg') return '小程序页面';
    if ((file.startsWith('icon/') && !file.endsWith('柚子背景.png')) || villageRootIcons.has(file)) return '功能图标';
    return '视觉素材';
  }
  if (project.variant && file.startsWith('LOGO/')) return '标志素材';
  return project.folder.startsWith('APP') ? '小程序页面' : '设计物料';
}
export function includeAsset(project, file) {
  if (!project.variant) return true;
  return project.variant === 'yellow' ? sportsYellowPages.has(file) : !sportsYellowPages.has(file);
}
