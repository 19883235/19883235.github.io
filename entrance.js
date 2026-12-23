// 只有已启用身份验证的访客站点可以在这里公开。管理端不写入本文件。
const visitor = '';
document.querySelector('#enter').onclick = () => {
  if(visitor) location.assign(visitor);
  else document.querySelector('#status').textContent='暂未开放，请向主人索取邀请。';
};
