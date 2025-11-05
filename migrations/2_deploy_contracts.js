const Attendance = artifacts.require("Attendance");

module.exports = function (deployer) {
  deployer.deploy(Attendance, { gas: 6500000 });
};