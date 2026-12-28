export function findChat(response, challenge) {
    if (!response?.ok || !Array.isArray(response.result)) {
        throw new Error('Telegram rejected getUpdates. Use a dedicated bot without a webhook.');
    }
    const matches = response.result.map(update => update.message).filter(message =>
        message?.chat?.type === 'private' && message.text === challenge &&
        message.from?.id === message.chat.id && Number.isSafeInteger(message.chat.id)
    );
    if (matches.length !== 1) throw new Error('Expected exactly one private pairing message. Retry pairing.');
    return String(matches[0].chat.id);
}

export function makeConfig(token, chat, marker) {
    if (!/^\d+:[A-Za-z0-9_-]{20,}$/.test(token) || !/^[1-9]\d*$/.test(chat) ||
        !/^GARMIN_MUSIC_[0-9A-F]{10}$/.test(marker)) throw new Error('Invalid pairing values.');
    return 'module Personal {\n' +
        '    const TOKEN = "' + token + '";\n' +
        '    const CHAT = "' + chat + '";\n' +
        '    const MARKER = "' + marker + '";\n}\n';
}
