let ioInstance = null;
function init(io) { ioInstance = io; }
function getIO() { return ioInstance; }
module.exports = { init, getIO };
