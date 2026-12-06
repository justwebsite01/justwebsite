importScripts('core.js');
onmessage = e => {
  const m = e.data;
  const pages = BookCore.process(m);
  postMessage({ capId: m.capId, nums: m.nums, pages }, pages.map(p => p.buffer));
};
