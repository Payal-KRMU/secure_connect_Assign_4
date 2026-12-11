const emitter = require('./appEvents');

// Event-driven features built on Node's EventEmitter
function registerListeners() {
  emitter.on('user:registered', (user) => {
    console.log(`[event] user:registered -> ${user.username} (${user.email})`);
  });

  emitter.on('user:loggedIn', (user) => {
    console.log(`[event] user:loggedIn -> ${user.username} at ${new Date().toISOString()}`);
  });

  emitter.on('user:loginFailed', ({ email }) => {
    console.log(`[event] user:loginFailed -> ${email}`);
  });

  emitter.on('note:created', (note) => {
    console.log(`[event] note:created -> "${note.title}" by ${note.owner}`);
  });

  emitter.on('note:deleted', (note) => {
    console.log(`[event] note:deleted -> "${note.title}"`);
  });

  emitter.on('chat:message', ({ room, username }) => {
    console.log(`[event] chat:message -> ${username} posted in #${room}`);
  });

  // once(): fires only for the very first signup after server start
  emitter.once('user:registered', (user) => {
    console.log(`[event] First user since boot: welcome ${user.username}!`);
  });
}

module.exports = registerListeners;
