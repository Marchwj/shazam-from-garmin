import { generateKeyPairSync, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { findChat, makeConfig } from './pairing.mjs';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const mode = process.argv[2] ?? 'garmin';
const local = '.local';
const key = process.env.CIQ_KEY || join(local, 'key.der');
const config = join(local, 'pairing', 'Personal.mc');

function findSdk() {
    if (process.env.CIQ_SDK) return process.env.CIQ_SDK;
    const active = join(process.env.APPDATA ?? '', 'Garmin', 'ConnectIQ', 'current-sdk.cfg');
    if (existsSync(active)) return readFileSync(active, 'utf8').trim();
    return join(local, 'sdk');
}

function findJava() {
    const jre = readdirSync(local).find(name => /^jdk-.*-jre$/.test(name));
    if (jre) return join(local, jre, 'bin', 'java.exe');
    return 'java';
}

async function ask(prompt, hidden = false) {
    const output = hidden ? new Writable({ write(chunk, enc, done) { done(); } }) : process.stdout;
    const io = createInterface({ input: process.stdin, output, terminal: true });
    io.once('SIGINT', () => process.exit(1));
    try {
        process.stdout.write(prompt);
        return (await io.question('')).trim();
    } finally {
        io.close();
        if (hidden) console.log();
    }
}

async function pair() {
    if (!process.stdin.isTTY) throw new Error('Use an interactive terminal for pairing.');
    const token = await ask('Dedicated Telegram bot token (hidden): ', true);
    if (!/^\d+:[A-Za-z0-9_-]{20,}$/.test(token)) throw new Error('Invalid bot token format.');
    const challenge = '/pair ' + randomBytes(8).toString('hex');
    console.log('Send this exact message to the bot in a private Telegram chat: ' + challenge);
    await ask('Press Enter after sending it. ');
    let response;
    try {
        const reply = await fetch('https://api.telegram.org/bot' + token + '/getUpdates', {
            method: 'POST', redirect: 'error', signal: AbortSignal.timeout(15000)
        });
        response = await reply.json();
    } catch {
        throw new Error('Cannot reach Telegram. Check your internet connection.');
    }
    const chat = findChat(response, challenge);
    const marker = 'GARMIN_MUSIC_' + randomBytes(5).toString('hex').toUpperCase();
    console.log('Set the iOS Telegram message filter to: ' + marker);
    return makeConfig(token, chat, marker);
}

async function build() {
    if (!['garmin', 'telegram', 'test', 'mock'].includes(mode)) {
        throw new Error('Choose garmin, telegram, test or mock.');
    }
    const jar = join(findSdk(), 'bin', 'monkeybrains.jar');
    if (!existsSync(jar)) throw new Error('Install the Connect IQ SDK or set CIQ_SDK.');
    mkdirSync(join(local, 'pairing'), { recursive: true });
    mkdirSync('bin', { recursive: true });
    if (!existsSync(key)) {
        if (process.env.CIQ_KEY) throw new Error('CIQ_KEY does not exist.');
        const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 4096 });
        writeFileSync(key, privateKey.export({ type: 'pkcs8', format: 'der' }), { flag: 'wx', mode: 0o600 });
    }
    const personal = mode === 'telegram';
    const telegram = personal || mode === 'mock';
    const out = { garmin: 'SHAZAM', test: 'Tests', telegram: 'Personal/SHAZAM', mock: 'Mock' }[mode];
    if (personal) mkdirSync('bin/Personal', { recursive: true });
    if (telegram) {
        const contents = personal ? await pair() : makeConfig('0:dummy_token_for_testing_only', '1', 'GARMIN_MUSIC_0000000000');
        writeFileSync(config, contents, { flag: 'wx', mode: 0o600 });
    }
    try {
        const result = spawnSync(findJava(), [
            '-Dfile.encoding=UTF-8', '-cp', jar, 'com.garmin.monkeybrains.Monkeybrains',
            '-f', telegram ? 'telegram.jungle' : 'monkey.jungle', '-d', 'instinct2',
            '-w', '-l', '2', '-y', key, '-o', 'bin/' + out + '.prg', mode === 'test' ? '-t' : '-r'
        ], { stdio: personal ? 'ignore' : 'inherit' });
        if (result.status !== 0) throw new Error('Build failed. Check Java, SDK and the Instinct 2 device profile.');
        console.log('Built bin/' + out + '.prg');
    } finally {
        if (telegram) unlinkSync(config);
    }
}

build().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});
