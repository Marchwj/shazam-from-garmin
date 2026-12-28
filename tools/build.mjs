import { generateKeyPairSync } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const mode = process.argv[2] ?? 'garmin';
const local = '.local';
const key = process.env.CIQ_KEY || join(local, 'key.der');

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

function build() {
    if (!['garmin', 'test'].includes(mode)) throw new Error('Choose garmin or test.');
    const jar = join(findSdk(), 'bin', 'monkeybrains.jar');
    if (!existsSync(jar)) throw new Error('Install the Connect IQ SDK or set CIQ_SDK.');
    mkdirSync(local, { recursive: true });
    mkdirSync('bin', { recursive: true });
    if (!existsSync(key)) {
        if (process.env.CIQ_KEY) throw new Error('CIQ_KEY does not exist.');
        const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 4096 });
        writeFileSync(key, privateKey.export({ type: 'pkcs8', format: 'der' }), { flag: 'wx', mode: 0o600 });
    }
    const output = mode === 'test' ? 'bin/Tests.prg' : 'bin/SHAZAM.prg';
    const result = spawnSync(findJava(), [
        '-Dfile.encoding=UTF-8', '-cp', jar, 'com.garmin.monkeybrains.Monkeybrains',
        '-f', 'monkey.jungle', '-d', 'instinct2', '-w', '-l', '2',
        '-y', key, '-o', output, mode === 'test' ? '-t' : '-r'
    ], { stdio: 'inherit' });
    if (result.status !== 0) throw new Error('Build failed. Check Java, SDK and the Instinct 2 device profile.');
    console.log('Built ' + output);
}

try {
    build();
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
}
