function log(service, level, message, meta = {}) {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    service,
    level,
    message,
    ...meta,
  }));
}

module.exports = (serviceName) => ({
  info: (msg, meta) => log(serviceName, 'info', msg, meta),
  warn: (msg, meta) => log(serviceName, 'warn', msg, meta),
  error: (msg, meta) => log(serviceName, 'error', msg, meta),
});
