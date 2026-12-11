import manifest from './generated/portfolio.json';
export const projects = manifest;
export const categories = [
  { key: 'app', label: 'APP / 小程序', short: 'APP 设计' },
  { key: 'event', label: '活动设计', short: '活动设计' },
  { key: 'graphic', label: '平面设计', short: '平面设计' },
];
export const totalImages = projects.reduce((sum,p)=>sum+p.gallery.length,0);
