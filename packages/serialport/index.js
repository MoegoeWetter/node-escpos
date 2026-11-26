'use strict';
const util          = require('util');
const EventEmitter  = require('events');

/**
 * SerialPort device
 * @param {[type]} port
 * @param {[type]} options
 */
function Serial(port, options) {
  EventEmitter.call(this);
  var self = this;
  options = options || { baudRate: 9600, autoOpen: false };
  const SerialPort = require('serialport');
  this.device = new SerialPort(port, options);
  this.device.on('close', function (err) { self.emit('disconnect', self.device, err); }); 
  this.device.on('error', function (err) { self.lastError = err; }); 
}
util.inherits(Serial, EventEmitter);

/**
 * open deivce
 * @param  {Function} callback
 * @return {[type]}
 */
Serial.prototype.open = function(callback){
  this.device.open(callback);
  return this;
};

/**
 * write data to serialport device
 * @param  {[type]}   buf      [description]
 * @param  {Function} callback [description]
 * @return {[type]}            [description]
 */
Serial.prototype.write = function(data, callback){
  this.device.write(data, callback);
  return this;
};

/**
 * close device
 * @param  {Function} callback  [description]
 * @param  {int}      timeout   [allow manual timeout for emulated COM ports (bluetooth, ...)]
 * @return {[type]} [description]
 */
Serial.prototype.close = function (callback, timeout) {
  var device = this.device;
  var done = function (err) { callback && callback(err || null); };
  if (!device || !device.isOpen) { process.nextTick(done); return this; }   // drain would wait forever otherwise
  device.drain(function (err) {
    if (err || !device.isOpen) return done(err);
    device.flush(function (err) {
      setTimeout(function () {
        if (!device.isOpen) return done(err);
        device.close(function (closeErr) { done(err || closeErr); });
      }, typeof timeout === 'number' && timeout > 0 ? timeout : 0);
    });
  });
  return this;
};

/**
 * read buffer from the printer
 * @param  {Function} callback
 * @return {Serial}
 */
Serial.prototype.read = function(callback) {
  this.device.on('data', function(data) {
    callback(data);
  });
  return this;
};

/**
 * expose
 */
module.exports = Serial;
