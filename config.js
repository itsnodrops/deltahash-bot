export default {
    // Enable debug mode - logs full request/response payloads to logs/process.log
    DEBUG: false,

    // Proxy configuration
    USE_PROXY: true,

    // Heartbeat interval in seconds (randomized ±2s at runtime)
    HEARTBEAT_INTERVAL: 30,

    // Delays (milliseconds)
    DELAYS: {
        BETWEEN_ACCOUNTS_MS: 3000,
        BETWEEN_OPERATIONS_MS: 2000,
    },

    // Schedule mode - START_TIME/STOP_TIME in HH:MM 24h format
    // Both empty = run indefinitely. Both set = run only in window.
    START_TIME: '',
    STOP_TIME: '',
    // Supports overnight (e.g., START 22:00 STOP 06:00)
    // START_TIME: '22:00',
    // STOP_TIME: '06:00',

    // Self-healing: consecutive HB failures before re-auth attempt
    MAX_HB_FAILURES: 3,

    // Re-auth retry interval (ms) when session is invalid
    REAUTH_RETRY_INTERVAL: 10000, // 10 seconds
};
