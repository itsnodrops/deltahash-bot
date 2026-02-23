import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const PATHS = {
    log: path.join(__dirname, 'logs', 'process.log'),
    data: path.join(__dirname, 'data', 'data.json'),
    env: path.join(__dirname, '.env'),
    proxies: path.join(__dirname, 'proxies.txt'),
};

// Ensure essential directories exist
['logs', 'data'].forEach(dir => {
    const dirPath = path.join(__dirname, dir);
    if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
});

async function clearLog() {
    if (fs.existsSync(PATHS.log)) {
        fs.writeFileSync(PATHS.log, '');
        console.log('Log file cleared.');
    } else {
        console.log('Log file does not exist.');
    }
}

async function clearData() {
    fs.writeFileSync(PATHS.data, '{}');
    console.log('Data file reset to {}.');
}

async function watchLog() {
    try {
        if (!fs.existsSync(PATHS.log)) {
            console.log('No log file found to watch.');
            process.exit(0);  // Exit if no log file
        }
        console.log(`Watching ${PATHS.log}... (Press Ctrl+C to stop)`);
        const { spawn } = await import('child_process');
        const child = spawn('tail', ['-f', PATHS.log], { stdio: 'inherit' });
        
        // Keep process alive while tail runs
        child.on('error', (err) => {
            console.error('Failed to start tail:', err.message);
            process.exit(1);
        });
        
        child.on('exit', (code) => {
            process.exit(code || 0);
        });
        
        // Wait indefinitely (tail -f runs until Ctrl+C)
        await new Promise(() => {});
    } catch (error) {
        console.error('Error watching log:', error.message);
        process.exit(1);
    }
}

async function checkConfig() {
    console.log('--- Configuration Check ---');
    if (!fs.existsSync(PATHS.env)) {
        const exampleEnv = path.join(__dirname, '.env.example');
        if (fs.existsSync(exampleEnv)) {
            fs.copyFileSync(exampleEnv, PATHS.env);
            console.log('[OK] Created .env from .env.example');
        } else {
            console.log('[FAIL] .env missing and .env.example not found');
        }
    } else {
        console.log('[OK] .env exists');
    }
    if (!fs.existsSync(PATHS.proxies)) {
        fs.writeFileSync(PATHS.proxies, '');
        console.log('[OK] Created empty proxies.txt');
    } else {
        console.log('[OK] proxies.txt exists');
    }
    if (!fs.existsSync(PATHS.data)) {
        fs.writeFileSync(PATHS.data, '{}');
        console.log('[OK] Created empty data.json');
    } else {
        console.log('[OK] data.json exists');
    }
}

async function showAccounts() {
    if (!fs.existsSync(PATHS.data)) {
        console.log('No data file found.');
        return;
    }
    try {
        const content = fs.readFileSync(PATHS.data, 'utf8');
        const data = JSON.parse(content || '{}');
        const entries = Object.entries(data);
        if (entries.length === 0) {
            console.log('No accounts found in data.json');
            return;
        }
        const table = entries.map(([id, info]) => ({
            ID: id,
            Username: info.username || 'N/A',
            Earned: info.totalEarned ? info.totalEarned.toFixed(6) : '0.000000',
            Heartbeats: info.heartbeatCount || 0,
            Epoch: info.epoch || info.lastEpoch || '-',
            Status: info.status || 'N/A',
            'Last Update': info.updatedAt || 'N/A'
        }));
        console.table(table);
    } catch (error) {
        console.error('Error reading data.json:', error.message);
    }
}

async function runBot() {
    try {
        await import('dotenv/config');
        const { startBot } = await import('./src/app.js');
        await startBot();
    } catch (error) {
        const timestamp = new Date().toISOString();
        console.error('Fatal error:', error);
        try {
            fs.appendFileSync(PATHS.log, `[FATAL] [${timestamp}] ${error.stack || error.message}\n`);
        } catch (e) {}
        process.exit(1);
    }
}

// Global handlers
process.on('unhandledRejection', (reason) => {
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] Unhandled Rejection:`, reason);
    try {
        fs.appendFileSync(PATHS.log, `[REJECTION] [${timestamp}] ${reason?.stack || reason}\n`);
    } catch (e) {}
    process.exit(1);
});

process.on('uncaughtException', (error) => {
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] Uncaught Exception:`, error);
    try {
        fs.appendFileSync(PATHS.log, `[EXCEPTION] [${timestamp}] ${error.stack || error.message}\n`);
    } catch (e) {}
    process.exit(1);
});

async function main() {
    try {
        const args = process.argv.slice(2);
        const command = args[0];

        switch (command) {
            case '--clear-log':
                await clearLog();
                process.exit(0);
                break;
            case '--clear-data':
                await clearData();
                process.exit(0);
                break;
            case '--check-log':
                await watchLog();
                break;
            case '--check-config':
                await checkConfig();
                process.exit(0);
                break;
            case '--check-data':
                await showAccounts();
                process.exit(0);
                break;
            default:
                await runBot();
        }
    } catch (error) {
        console.error('CLI Error:', error.message);
        process.exit(1);
    }
}

main();
