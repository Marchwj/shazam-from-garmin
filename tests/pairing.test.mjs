import test from 'node:test';
import assert from 'node:assert/strict';
import { findChat, makeConfig } from '../tools/pairing.mjs';

const challenge = '/pair aa55';
const message = { text: challenge, chat: { type: 'private', id: 7483648001 }, from: { id: 7483648001 } };
const updates = (...messages) => ({ ok: true, result: messages.map(message => ({ message })) });

test('only an exact private pairing message selects a chat, including a 64-bit chat ID', () => {
    assert.equal(findChat(updates(null, { ...message, text: '/start' }, message), challenge), '7483648001');
});

test('rejects groups, mismatched senders, unrelated messages and duplicates', () => {
    for (const data of [
        updates({ ...message, chat: { type: 'group', id: message.chat.id } }),
        updates({ ...message, from: { id: 123 } }),
        updates({ ...message, text: challenge + '!' }),
        updates(message, message), updates(), { ok: false }
    ]) {
        assert.throws(() => findChat(data, challenge));
    }
});

test('configuration allows only validated Monkey C string literals', () => {
    const token = '0:dummy_token_for_testing_only';
    const marker = 'GARMIN_MUSIC_A0B1C2D3E4';
    assert.match(makeConfig(token, '123', marker), /const CHAT = "123";/);
    assert.throws(() => makeConfig(token + '"', '123', marker));
    assert.throws(() => makeConfig(token, '-101', marker));
    assert.throws(() => makeConfig(token, '123', 'no filter'));
});
