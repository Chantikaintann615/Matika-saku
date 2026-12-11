const os = require('node:os');

if (process.platform === 'win32') {
  // tsx needs only the username to name its temp folder. Avoid a native
  // account lookup that can fail in some managed Windows + Node environments.
  os.userInfo = () => ({
    uid: -1,
    gid: -1,
    username: process.env.USERNAME || process.env.USER || 'matika-saku',
    homedir: process.env.USERPROFILE || os.tmpdir(),
    shell: process.env.ComSpec || '',
  });
}
