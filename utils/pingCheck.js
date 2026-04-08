// child_process se exec import
const { exec } = require("child_process");

// OS detect karne ke liye built-in module
const os = require("os");

function pingCheck(ip) {

  return new Promise((resolve) => {

    // current OS ka type nikal rahe hain
    const platform = os.platform();

    // Windows me "-n", Linux/Mac me "-c" use hota hai
    let command;

    if (platform === "win32") {
      // Windows ke liye
      command = `ping -n 2 ${ip}`;
    } else {
      // Linux / Mac ke liye
      command = `ping -c 2 ${ip}`;
    }

    // ping command run kar rahe hain
    exec(command, (error, stdout) => {

      // output print kar rahe hain debug ke liye
      console.log("Ping Output:", stdout);

      // agar error aaya to system unreachable
      if (error) return resolve(false);

      // Windows me TTL= hota hai, Linux/Mac me ttl bhi ho sakta hai
      if (stdout.includes("TTL=") || stdout.includes("ttl=")) {
        resolve(true); // ping success
      } else {
        resolve(false); // ping fail
      }
    });
  });
}

// function export
module.exports = pingCheck;