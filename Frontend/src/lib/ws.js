export function connectRealtime(_onMessage) {
  // Real-time telemetry WebSocket mock/wrapper
  const dummy = { close() {}, send() {} };
  return dummy;
}
