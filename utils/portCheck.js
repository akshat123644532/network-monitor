const net = require("net");

function portCheck(port, host) {
  return new Promise((resolve) => {
    const socket = new net.Socket();

    socket.setTimeout(3000);

    socket.on("connect", () => {
      socket.destroy();
      resolve(true);
    });

    socket.on("timeout", () => {
      socket.destroy();
      resolve(false);
    });

    socket.on("error", () => {
      resolve(false);
    });

    socket.connect(port, host);
  });
}

module.exports = portCheck;