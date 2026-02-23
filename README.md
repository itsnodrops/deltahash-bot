# DeltaHash Mining Bot

Automated mining $DTH on [DeltaHash Portal](https://portal.deltahash.ai?ref=DELTA-D8DA0B) with support for multi-account, proxy rotation, and concurrent processing.

> **WARNING** \
> **Code Obfuscation Notice**: This script will be obfuscated to prevent unauthorized code redistribution. The full source code will be shared publicly after the event ends.

## Features

- **Cookie Authentication** - Session-based login using `connect.sid` cookie
- **Auto Device Registration** - Desktop device fingerprinting for new accounts (faster mining speed)
- **Mobile UA Fallback** - Auto-switches to mobile identity if desktop mining fails (HTTP 400)
- **Social Tasks Auto-Completion** - Automatically completes X follow and TG join tasks for bonus multiplier
- **Auto Mining** - Automated mining with heartbeat system
- **Self-Healing** - Auto re-auth after 3 consecutive heartbeat failures with periodic retry
- **Time-Based Scheduling** - `START_TIME`/`STOP_TIME` windows (supports overnight, e.g. 22:00→06:00)
- **Multi-Account** - Process multiple accounts concurrently
- **Pool-Based Concurrency** - Proxies immediately reassigned when idle for max efficiency
- **Proxy Support** - HTTP, HTTPS, SOCKS4, and SOCKS5 proxies with rotation
- **TUI Dashboard** - Real-time monitoring of all account activities
- **WebSocket Updates** - Live network stats (active miners, epoch info)
- **Smart Delays** - Randomized heartbeat intervals to avoid detection
- **Balance Tracking** - Persistent earnings tracking across restarts
- **Dynamic Fingerprinting** - Client hints auto-generated from each account's user agent

## Requirements

- **X** account
- **[DeltaHash Portal](https://portal.deltahash.ai?ref=DELTA-D8DA0B)** account
- **Node.js** v18 or higher
- **npm** (Node Package Manager)
- **Session cookies** (`connect.sid`) - Get from browser DevTools
- **Proxies** (Optional but recommended for multiple accounts)

## Quick Start

### 1. Clone or Download the Repository

```bash
git clone https://github.com/itsnodrops/deltahash-bot.git
cd deltahash-bot
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Accounts

Create a `.env` file with your session cookies:

```env
# Account tokens (numbered format)
TOKEN_1=connect.sid=s%3Ayour_token_here
TOKEN_2=connect.sid=s%3Ayour_token_here
```

### 4. Add Proxies (Optional)

Edit `proxies.txt` to add your proxies (one per line):

```
http://user:pass@proxy1.com:8080
socks5://user:pass@proxy2.com:1080
socks4://proxy3.com:1080
```

**Supported formats:**
- HTTP: `http://user:pass@host:port` or `http://host:port`
- HTTPS: `https://user:pass@host:port` or `https://host:port`
- SOCKS5: `socks5://user:pass@host:port` or `socks5://host:port`
- SOCKS4: `socks4://user:pass@host:port` or `socks4://host:port`

### 5. Run the Bot

```bash
npm start
```

## How It Works

### Processing Flow

1. **Schedule Check** - If `START_TIME`/`STOP_TIME` set, waits until within window
2. **Authentication** - Validates session cookie via `/api/auth/me`
3. **Device Registration** - Registers desktop fingerprint via `/api/devices/connect` (new accounts only, faster mining speed)
4. **Social Tasks** - Checks and auto-completes uncompleted social tasks (X follow, TG join) for bonus boost
5. **Mining Connect** - Starts mining session for current epoch (with mobile fallback on HTTP 400)
6. **Heartbeat Loop** - Sends heartbeat every ~30s (±2s jitter) to earn tokens
7. **Self-Healing** - After 3 consecutive HB failures: re-auth → restart mining → retry every 3s if needed
8. **WebSocket Sync** - Maintains real-time connection for network updates
9. **Schedule Stop** - At `STOP_TIME`, graceful shutdown → sleep → restart at next `START_TIME`

### Pool-Based Concurrency

The bot uses a **proxy pool** for maximum efficiency:
- **10 proxies, 50 accounts** -> 10 accounts run concurrently
- When one account finishes, its proxy is **immediately** reassigned
- Random delays between account startups

## Configuration

Configure the bot using `config.js` for settings and `.env` for account tokens.

### 1. Bot Settings (`config.js`)

```js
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
    // Both empty = run indefinitely.
    START_TIME: '',
    STOP_TIME: '',

    // Both set = run only in window. Supports overnight (e.g., START 22:00 STOP 06:00)
    // START_TIME: '22:00', 
    // STOP_TIME: '06:00',

    // Self-healing: consecutive HB failures before re-auth attempt
    MAX_HB_FAILURES: 3,

    // Re-auth retry interval (ms) when session is invalid
    REAUTH_RETRY_INTERVAL: 10000, // 10 seconds
};
```

### 2. Account Tokens & Schedule (`.env`)

```env
# Account tokens (numbered format)
TOKEN_1=connect.sid=s%3Ayour_token_here
TOKEN_2=connect.sid=s%3Ayour_token_here
```

## Data Storage


| Path | Purpose |
|------|---------|
| `.env` | Session tokens (connect.sid cookies) |
| `proxies.txt` | Proxy list |
| `logs/process.log` | Activity logs |
| `data/data.json` | Account data, balances, identity, platform type, social tasks status (gitignored) |

## Troubleshooting

| Issue | Solution |
|-------|----------|
| No accounts loaded | Check `.env` for `TOKEN_1`, `TOKEN_2`, etc. |
| Proxy connection failed | Verify proxy format includes protocol (`http://`, `socks5://`, etc.) |
| Session expired (401) | Bot self-heals after 3 HB failures; if persistent, update `connect.sid` in `.env` |
| Device registration failed | Non-fatal — account may already be registered server-side |
| Mining connect 400 error | Desktop mining failed — bot auto-switches to mobile UA and persists the change |
| Mining already active | Bot handles reconnection automatically |
| All proxies blocked | Add more proxies or wait for cooldown |
| WebSocket disconnected | Auto-reconnects with exponential backoff (up to 5 attempts) |
| Bot not starting on time | Check `START_TIME`/`STOP_TIME` format is `HH:MM` (24h) |

## Utility Scripts

Manage bot data and logs easily with these npm scripts:

```bash
npm start              # Run the bot
npm run clear-log      # Clear log file
npm run check-log      # Watch log file (tail -f)
npm run clear-data     # Reset data.json
npm run check-data     # Show accounts summary table
```

## Notes

- **Mining**: Continuous heartbeat-based mining, earnings per epoch
- **Self-Healing**: After 3 consecutive heartbeat failures, the bot re-validates the session and restarts mining automatically. If re-auth fails, it retries every 5 minutes.
- **Device Registration**: New accounts get a desktop browser fingerprint (Windows/macOS/Linux UA with randomized GPU/screen/hashes/timezone) for faster mining speed. Stored in `data.json` to avoid re-registering.
- **Mobile Fallback**: If desktop mining fails (HTTP 400), the bot auto-switches to a mobile Android identity (22 device models, randomized fingerprint), persists `platform: 'mobile'` to `data.json`, and skips the desktop attempt on future runs.
- **Social Tasks**: On first run, the bot checks `/api/profile` for uncompleted social tasks (X follow, TG join) and auto-completes them via `/api/social/complete`. Completion status is persisted in `data.json` so tasks are only attempted once.
- **Scheduling**: `START_TIME=08:00` + `STOP_TIME=22:00` runs the bot only during that window. Supports overnight (e.g., `22:00`→`06:00`). Leave both empty to run 24/7.
- **Cookie Refresh**: The `connect.sid` cookie is valid for approximately **~7 days**, you must re-login and update the tokens in `.env` when token expired.
- **Concurrency**: Based on proxy count (1 account at a time without proxies)
- **User Agents**: Randomly generated per account (mobile or desktop) and persisted across restarts
- **Client Hints**: `sec-ch-ua`, `sec-ch-ua-mobile`, and `sec-ch-ua-platform` headers are dynamically derived from each account's user agent
- **Data Persistence**: Account data stored locally, never shared or uploaded
- **See snippet.md**: Refer to `snippet.md` for how to extract your `connect.sid` cookie

## Contribution

Feel free to open pull requests, report bugs, or suggest features. Contributions are always welcome!

## Disclaimer

This tool is for educational and testing purposes only on the [DeltaHash Portal](https://portal.deltahash.ai?ref=DELTA-D8DA0B). Use at your own risk. The authors are not responsible for any consequences resulting from the use of this software.

## License

This project is licensed under the [MIT License](https://github.com/itsnodrops/deltahash-bot/blob/main/LICENSE).
