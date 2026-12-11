const { EventEmitter } = require('events');

// One shared emitter used across the whole app
class AppEmitter extends EventEmitter {}
module.exports = new AppEmitter();
