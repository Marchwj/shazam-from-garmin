# Shazam Remote for Garmin Instinct 2

Start music recognition on a nearby iPhone by opening a Connect IQ watch app.
The iPhone runs the **Recognise Music** action in Shortcuts. The watch sends
one signal and never records audio. This is an independent prototype.

**Tested setup** — The original build triggered music recognition on a Garmin
Instinct 2 (firmware 17.22) paired with an iPhone 17 Pro (iOS 27.3.1). The
shorter link and the return notification still need a locked-phone test.

## First test without a bot

1. Install the standard `bin/SHAZAM.prg` build as described below. Keep the
   iPhone paired, allow Garmin Connect notifications and make sure Garmin Connect
   can run in the background.
2. Leave the automation off. Open **Shazam Remote** from the watch's GPS menu.
   Look for a Garmin Connect notification asking to open a link. Leave the link
   unopened. The notification itself is the trigger.
3. In Shortcuts set **When I receive a notification** to **Connect** (the
   blue C icon). The banner heading says **Connect IQ**, but the separate
   Connect IQ Store app does not send this notification. Choose **Add Filter
   → Message → contains → Shazam Remote**. Avoid filtering by the URL.
4. Keep **Recognise Music** and **Add to Library** enabled. Follow the
   [result notification steps](#show-the-track-on-the-watch) below.
5. Run the shortcut manually once to grant any requested permissions. Turn on
   the filtered automation, disable **Confirm Before Run** if present, and
   allow it to run when locked in its privacy settings. Leave any unfiltered
   test automation off.
6. Lock the iPhone, play music nearby and reopen the watch app. Verify that a
   track is added to the library without touching the phone. Check that a
   different notification does not start recognition.

The standard build uses [openWebPage](https://developer.garmin.com/connect-iq/api-docs/Toybox/Communications.html#openWebPage-instance_function)
over Bluetooth. Connect writes the prompt and includes the destination
`https://shazam.com`. This API has no documented custom title or body field.
Leave the prompt unopened.

## Show the track on the watch

The iPhone sends the result as a regular smart notification. It appears
in the watch's notification list, independently of the watch app's status.

1. Directly below **Recognise Music**, add **Show Notification** in Shortcuts.
   Expand the action to reveal **Title**.
2. In **Title**, select the output of **Recognise Music** using **Select
   Variable**. Tap the inserted variable and pick the song title property.
   In the notification body, insert the same output again and select the
   artist property. Both fields should contain variable tokens. For example,
   the watch might show **Midnight City** on the first line and **M83** below.
3. For an optional failure message, turn off **Error If Not Recognised**.
   Wrap the notification in **If** the recognition result **has any value**.
   In **Otherwise** add **Show Notification** with title **No match** and
   body **Try again closer to the music.**
4. Run once manually. Check that the Shortcuts notification appears in the
   iPhone's Notification Center. If available, enable **Allow Notifications**
   and **Notification Center** for Shortcuts. On the watch, enable **Phone
   → Smart Notifications** and allow app alerts for **General Use**.
5. Test with the phone locked. If the app is still on screen, press **BACK**
   after **Requested** and check the watch's notification list. When testing
   with an existing build, verify the result independently of the link change.

To reduce the link prompt on the iPhone, try hiding **Banners** and **Lock
Screen** alerts for Connect while keeping **Notification Center** enabled.
This affects all Connect alerts and the prompt may still reach the watch.
Retest the trigger and restore the original settings if it stops working.
For an optional English status, insert **Show Notification** with the text
**Listening for music…** immediately before **Recognise Music**.

See [Apple's Show Notification guide](https://support.apple.com/en-ph/guide/shortcuts/apd2175adcab/ios)
and [Garmin's iPhone notification settings](https://support.garmin.com/en-US/?faq=TLeDN92ZU0AgN4df6HakwA).

## Watch controls

Move **Shazam Remote** to the first position in **Activities & Apps** under
Favorites for quick access. From the watch face press **GPS**, then **GPS**
if the app is selected. **BACK** exits. **GPS** inside the app sends another
request. Repeated presses within three seconds and presses while sending
are ignored. A watch-wide hotkey depends on the firmware's available actions.

| Watch display | Meaning |
| --- | --- |
| Requested | The app asked Garmin Connect to display the link prompt. Delivery is unconfirmed. |
| Sent | Telegram accepted the message. Check the iPhone for the recognition result. |
| No phone | Check Bluetooth and open Garmin Connect on the iPhone, then press GPS. |
| Timed out | No reply within 15 seconds. Check the phone before retrying as delivery can be delayed. |
| Error / Bad reply / Send failed | Check connectivity, the bot token and whether the bot chat is blocked. |

## Install by USB

Connect the Instinct 2 to the computer with a data cable. Copy **only**
`SHAZAM.prg` into `GARMIN/APPS` on the watch, safely eject it and disconnect.
The standard and Telegram builds share one app ID. Install one at a time.
Do not install the test or mock builds.

## Optional Telegram build

Use this route if the Garmin prompt is missing or cannot be filtered.
It requires internet access and push notifications. The watch sends a short
marker via [Telegram Bot API](https://core.telegram.org/bots/api#sendmessage)
through Garmin Connect. Telegram receives the marker and chat ID. The
app sends no audio or song metadata to Telegram.

1. Create a dedicated bot with [@BotFather](https://t.me/BotFather) using
   `/newbot`. Open the new bot and tap **Start**. Keep the chat unmuted.
2. Follow the build prerequisites below. Run `node tools/build.mjs telegram`
   in a local terminal. Paste the token at the hidden prompt. Send the
   generated one-time pairing message to the bot in a private chat, then
   press Enter. The tool uses `getUpdates` to identify that chat without
   running a server. Use a fresh bot with no webhook or competing client.
3. Install `bin/Personal/SHAZAM.prg`. In your existing shortcut choose
   **Telegram → Add Filter → Message contains** and enter the full
   `GARMIN_MUSIC_…` marker printed by the tool. A new build generates a new
   marker. If available, also filter by the bot's notification title.
4. Enable only the filtered automation. Leave the Telegram chat screen,
   lock the phone and repeat the test above. Verify that ordinary Telegram
   messages do not start recognition.

**Keep personal builds private.** Anyone with a copy of the personal PRG
could recover the bot token. Use a bot with no other responsibilities.
Keep the signing key, compiler outputs, diagnostics and bot token out of Git
and shared folders. The builder removes the temporary `.local/pairing/Personal.mc`
after compilation. If interrupted, check for that file before retrying.
Revoke the token via BotFather if exposed.

## Build and test

Install [Garmin's SDK Manager](https://developer.garmin.com/connect-iq/connect-iq-basics/getting-started/),
select the active SDK and download the **Instinct 2** device profile under
API 3.4. Use Node.js 22+ and Java 17 on Windows. Set `CIQ_SDK` to the SDK
directory containing `bin` if it is not detected. Set `CIQ_KEY` to an existing
PKCS#8 DER developer key or let the builder create `.local/key.der` once.
Back up this private key for future updates.

```powershell
node tools/build.mjs
node --test tests/pairing.test.mjs
node tools/build.mjs mock
node tools/build.mjs test
```

The mock build type-checks the Telegram transport with dummy credentials.
To run the Monkey C tests, launch the Garmin simulator with the SDK's
`bin` directory and Java on PATH, then run
`monkeydo bin\Tests.prg instinct2 /t`. These tests cover repeat presses,
timeouts and late replies. Physical phone delivery requires the manual test.
