# Shazam Remote for Garmin Instinct 2

Open **Shazam Remote** from the watch’s GPS menu to identify a song playing nearby.
Your iPhone listens through its microphone and runs Shazam. An iPhone shortcut
sends the title and artist back to the watch as a smart notification.

**[Download SHAZAM.prg](https://github.com/Marchwj/shazam-from-garmin/releases/latest/download/SHAZAM.prg)** · [Install on the watch](#install-on-the-watch) · [Set up the iPhone shortcut](#set-up-the-iphone-shortcut) · [Troubleshooting](#troubleshooting)

## What you need

- A **Garmin Instinct 2** paired with your iPhone in **Garmin Connect**. The download targets the `instinct2` device profile. The 2S and 2X have separate profiles.
- An **iPhone running iOS 27** with Apple Shortcuts, the **Recognise Music** action, and the [notification automation trigger](https://support.apple.com/en-us/149045). Keep Bluetooth and internet access available.
- A computer and a USB data cable for installation. The standard download works without a developer account, Telegram, or a separate server.

Music recognition was confirmed on an Instinct 2 running firmware 17.22 paired
with an iPhone 17 Pro running iOS 27.3.1. Use the test below to check notification
delivery on your own devices.

## Install on the watch

1. On your computer, sign in to a GitHub account with access to this repository. Open the [latest release](https://github.com/Marchwj/shazam-from-garmin/releases/latest) and download **SHAZAM.prg** under **Assets**. The source archives are for developers.
2. Connect the watch by USB. In your file manager, open the **GARMIN** drive, then the **GARMIN** folder and its **APPS** subfolder.
3. Copy **SHAZAM.prg** into that folder. On Windows the path might be `D:\GARMIN\APPS\SHAZAM.prg`. To update, replace the previous copy of this file. Leave the other apps in place.
4. Safely eject the watch, unplug it, and wait for Garmin Connect to reconnect over Bluetooth.
5. On the iPhone, allow **Connect** notifications in **Settings → Notifications**. Enable **Notification Center**. On the watch, hold **MENU** and enable app alerts under **Phone → Smart Notifications → General Use**.
6. From the watch face, press **GPS**, select **Shazam Remote**, and press **GPS** to launch it. Look for a Connect alert containing `Shazam Remote wants to open https://shazam.com`. **Leave the link unopened.** Receiving the alert is the trigger.

**Finish setup on the iPhone.** [Create the shortcut below](#set-up-the-iphone-shortcut) to make the alert start recognition.

## Everyday use

Move **Shazam Remote** to the top of your favorites in **Activities & Apps**.
When the watch highlights it first, press **GPS** twice from the watch face.
Keep the iPhone within earshot of the music.

| Watch control or status | What it does |
| --- | --- |
| Open the app | Sends one request immediately. |
| **GPS** in the app | Tries again. Wait at least three seconds between presses. |
| **BACK** | Exits the watch app. The iPhone can finish recognition in the background. |
| **Requested** | The watch asked Connect to show the prompt. The song arrives separately from Shortcuts. |
| **No phone** | Check Bluetooth and open Garmin Connect on the iPhone, then press GPS. |

The watch uses Garmin’s [openWebPage](https://developer.garmin.com/connect-iq/api-docs/Toybox/Communications.html#openWebPage-instance_function)
to request a notification over Bluetooth. Connect chooses the wording and includes
the Shazam URL. The watch app never records audio.

## Troubleshooting

| What you see | What to check |
| --- | --- |
| Download returns 404 | Sign in with an account that can access this private repository and open [Releases](https://github.com/Marchwj/shazam-from-garmin/releases). |
| The watch only charges | Try a USB data cable. Check that the PRG is directly inside `GARMIN/APPS` and that the watch is an Instinct 2. |
| **Requested** but no alert | Open Garmin Connect, check that it can sync, and look in Notification Center. Check Focus and notification permissions. |
| The alert arrives but music recognition never starts | Select **Connect** with the blue C as the source. The banner heading **Connect IQ** can be misleading. If the wording is localized, use `Shazam Remote` as the message filter. |
| The notification literally says “Artist” or “Title” | Replace the typed words with the blue variables from **Recognise Music**. |
| The song appears only on the iPhone | Check Notification Center for **Shortcuts**, allow app notifications on the watch and check the watch’s notifications list. See [Garmin’s notification settings](https://support.garmin.com/en-US/?faq=TLeDN92ZU0AgN4df6HakwA). |
| It works only when unlocked | Run the shortcut once manually to grant permissions, then check **Allow Running When Locked** and any confirmation prompt. |

<details>
<summary>Optional Telegram trigger for advanced users</summary>


Use this route if the Garmin prompt is missing or cannot be filtered.
It requires internet access and push notifications. The watch sends a short
marker via [Telegram Bot API](https://core.telegram.org/bots/api#sendmessage)
through Garmin Connect. Telegram receives the marker and chat ID. The
app sends no audio or song metadata to Telegram.

1. Create a dedicated bot with [@BotFather](https://t.me/BotFather) using
   `/newbot`. Open the new bot and tap **Start**. Keep the chat unmuted.
2. Use the build prerequisites in the next section. Run `node tools/build.mjs telegram`
   in a local terminal. Paste the token at the hidden prompt. Send the
   generated one-time pairing message to the bot in a private chat, then
   press Enter. The tool uses `getUpdates` to identify that chat without
   running a server. Use a fresh bot with no webhook or competing client.
3. Install `bin/Personal/SHAZAM.prg`. In your existing shortcut choose
   **Telegram → Add Filter → Message contains** and enter the full
   `GARMIN_MUSIC_…` marker printed by the tool. A new build generates a new
   marker. If available, also filter by the bot's notification title.
4. Enable only the filtered automation. Leave the Telegram chat screen,
   lock the phone and run the [locked-phone test](#test-the-complete-setup). Verify that ordinary Telegram
   messages do not start recognition.

**Keep personal builds private.** Anyone with a copy of the personal PRG
could recover the bot token. Use a bot with no other responsibilities.
Keep the signing key, compiler outputs, diagnostics and bot token out of Git
and shared folders. The builder removes the temporary `.local/pairing/Personal.mc`
after compilation. If interrupted, check for that file before retrying.
Revoke the token via BotFather if exposed.

</details>

<details>
<summary>Build from source and run the tests</summary>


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
`monkeydo bin\Tests.prg instinct2 /t`. These tests cover launch behavior, GPS presses,
timeouts and late replies. Physical phone delivery requires the manual test.

</details>

## Set up the iPhone shortcut

### 1. Open Shortcuts

Swipe down on the iPhone Home Screen and search for **Shortcuts**.
Tap the multicolored app icon on the left. The **Garmin - Shazam** tile in
the example appears after you create the shortcut.

<img src="docs/iphone/01-shortcuts.png" width="430" alt="Spotlight results with the multicolored Shortcuts app on the left">

Open **Library → All Shortcuts**, tap **+**, and name the shortcut
`Garmin - Shazam`. You can find it under **Automation** once it has a trigger.

<img src="docs/iphone/02-library.png" width="360" alt="Shortcuts Library showing All Shortcuts at the top and Automation at the bottom">

### 2. Choose the notification that starts Shazam

In the shortcut editor, open **Edit → Automation** and choose
**When I receive a notification**. [Apple’s automation guide](https://support.apple.com/en-il/guide/shortcuts/apdfbdbd7123/10.0/ios/27)
covers the trigger and lock-screen settings.

| Setting | Choose |
| --- | --- |
| From | **Connect** (Garmin’s blue C icon) |
| Add Filter | **Message** |
| Condition | **contains** |
| Text | `Shazam Remote wants to open` |

**Select Connect even if the notification heading says Connect IQ.** The
separate Connect IQ Store app uses an IQ icon. Keep the filter enabled so
unrelated Garmin alerts do not start the microphone.

### 3. Add music recognition

Search for **Recognise Music** (or **Recognize Music**) and add the Shazam
action. Enable **Add to Library** to save matches. Turn off **Error If Not
Recognised** if you want to handle unsuccessful searches yourself.

### 4. Send the song title and artist to your watch

Add **Show Notification** immediately below **Recognise Music**.
Tap the blue disclosure arrow to show all fields.

1. **Artist in the body** — Tap the blue **Recognise Music** token beside **Show notification** and choose **Artist**. If the field is empty, press and hold it, tap **Select Variable**, and choose the output of **Recognise Music** first.
2. **Song title in the heading** — In the **Title** field, insert the same **Recognise Music** output again. Tap this second token and choose **Title**.
3. **Sound and attachment** — Set **Play Sound** to your preference and leave **Attachment** empty.

Compare the finished shortcut with this example. **Artist** and **Title**
should both be blue variable tokens. The watch will show the song name on
the first line and the performer below it.

<img src="docs/iphone/03-automation.png" width="390" alt="Complete shortcut with a Connect message filter, Recognise Music and Show Notification using Artist as the body and Title as the heading">

The screenshots have been cropped and blurred for privacy. For help with
the blue tokens, see [Apple’s variable guide](https://support.apple.com/guide/shortcuts/use-variables-apdd02c2780c/ios)
and [Show Notification](https://support.apple.com/en-ph/guide/shortcuts/apd2175adcab/ios).

**Optional no-match alert** — Add **If** after **Recognise Music** and
select **has any value** for its result. Place the song notification inside
that branch. Under **Otherwise**, add a second notification with the title
**No match** and body **Try again closer to the music.**

### 5. Enable automatic runs

Save and run the shortcut manually once with music playing. Grant the
permissions iOS requests for music recognition and notifications. Enable
the automation and turn off **Confirm Before Run** if shown. In the shortcut’s
**Info → Privacy** settings, enable **Allow Running When Locked** if you want
hands-free operation. Make sure Shortcuts alerts appear in Notification Center.

## Test the complete setup

1. Lock the iPhone and play a song nearby.
2. Open **Shazam Remote** on the watch. Leave the Connect prompt untouched.
3. When you see **Requested**, press **BACK**. Check for a second notification from **Shortcuts** showing the title and artist.
4. If the result is missing, check the iPhone’s Notification Center to see which of the two notifications arrived. Follow the [troubleshooting table](#troubleshooting) for that step.
