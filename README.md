# Shazam Remote for Garmin Instinct 2

Open **Shazam Remote** from the watch’s GPS menu to identify a song playing nearby.
Your iPhone listens through its microphone and runs Shazam. You can check the
title and artist on your iPhone or add an optional notification on your watch.

**Shazam works even when your iPhone is locked.** Enable [Allow Running When Locked](#5-enable-automatic-runs) in the shortcut’s privacy settings.

| 1. Select Shazam Remote | 2. Press GPS to launch |
| :---: | :---: |
| ![Shazam Remote highlighted above Siła and Bieg in the Instinct 2 activity list](docs/watch/activities.png) | ![Shazam Remote showing Requested and GPS: Again](docs/watch/requested.png) |

<p align="center">
  <img src="docs/watch/demo.gif" width="320" alt="A Garmin Connect notification starts Shazam on a locked iPhone. The song title and artist appear a few seconds later.">
</p>

**Requested** means the watch has sent a request to Garmin Connect. Your iPhone identifies the song.

**[Download SHAZAM.prg](https://github.com/Marchwj/shazam-from-garmin/releases/latest/download/SHAZAM.prg)** · **[Download iPhone shortcut](https://raw.githubusercontent.com/Marchwj/shazam-from-garmin/main/shortcuts/Garmin%20-%20Shazam.shortcut)**

[Install on the watch](#install-on-the-watch) · [Set up the iPhone shortcut](#set-up-the-iphone-shortcut) · [Troubleshooting](#troubleshooting)

## What you need

- A **Garmin Instinct 2** paired with your iPhone in **Garmin Connect**. The download targets the `instinct2` device profile. The 2S and 2X have separate profiles.
- An **iPhone running iOS 27** with Apple Shortcuts, the **Recognise Music** action, and the [notification automation trigger](https://support.apple.com/en-us/149045). Keep Bluetooth and internet access available.
- A computer and a USB data cable for installation. The download works without a developer account or a separate server.

### Tested devices

Music recognition worked with the following devices paired together.

| Device | Software version |
| --- | --- |
| Garmin Instinct 2 | Firmware 17.22 (ob8ee59) |
| iPhone 17 Pro | iOS 27.3.1 |

Use the [setup test](#test-the-complete-setup) to check notification delivery on your own devices.

## Install on the watch

1. On your computer, open the [latest release](https://github.com/Marchwj/shazam-from-garmin/releases/latest) and download **SHAZAM.prg** under **Assets**. The source archives are for developers.
2. Connect the watch by USB. In your file manager, open the **GARMIN** drive, then the **GARMIN** folder and its **APPS** subfolder.
3. Copy **SHAZAM.prg** into that folder. On Windows the path might be `D:\GARMIN\APPS\SHAZAM.prg`. To update, replace the previous copy of this file. Leave the other apps in place.
4. Safely eject the watch, unplug it, and wait for Garmin Connect to reconnect over Bluetooth.
5. On the iPhone, allow **Connect** notifications in **Settings → Notifications** and enable **Notification Center**. These alerts trigger recognition even if you only want the result on your phone.
6. From the watch face, press **GPS**, select **Shazam Remote**, and press **GPS** to launch it. Look for a Connect alert containing `Shazam Remote wants to open https://shazam.com`. **Leave the link unopened.** Receiving the alert is the trigger.

**Finish setup on the iPhone.** [Install the shortcut](#set-up-the-iphone-shortcut) to make the alert start recognition.

## Everyday use

### Quick launch with two GPS presses

From the watch face, press **GPS** to find **Shazam Remote** in the same list
as **Strength** and **Run** (shown as **Siła** and **Bieg** in the photo above).

On the **Instinct 2 running firmware 17.22**, Garmin’s **Hot Keys** menu
doesn’t let you assign a button or button combination to an individual
Connect IQ app. For quick access, put **Shazam Remote** first in the app list.

1. Hold **MENU** and open **Activities & Apps → Shazam Remote**.
2. Select **Add to Favorites** if the app isn’t already a favorite.
3. Select **Reorder** and use **UP** or **DOWN** to move it to the top.

Once the list opens with **Shazam Remote** highlighted, you can start a search
without looking at the screen. From the watch face, **press GPS twice**.
The first press opens the list and the second launches the app, which immediately
requests recognition on your iPhone. Keep the phone within earshot of the music.

The watch may remember a different favorite after you use it. If that happens,
select **Shazam Remote** again before pressing **GPS** to launch it.

I’ll update this guide if Garmin adds support for app-specific hot keys.

### Watch controls and status

| Watch control or status | What it does |
| --- | --- |
| Open the app | Sends one request immediately. |
| **GPS** in the app | Tries again. Wait at least three seconds between presses. |
| **BACK** | Exits the watch app. The iPhone can finish recognition in the background. |
| **Requested** | The watch asked Connect to show the prompt. Check the result on your iPhone or in the optional watch notification. |
| **No phone** | Check Bluetooth and open Garmin Connect on the iPhone, then press GPS. |

The watch uses Garmin’s [openWebPage](https://developer.garmin.com/connect-iq/api-docs/Toybox/Communications.html#openWebPage-instance_function)
to request a notification over Bluetooth. Connect chooses the wording and includes
the Shazam URL. The watch app never records audio.

## Troubleshooting

| What you see | What to check |
| --- | --- |
| Download returns 404 | Open [Releases](https://github.com/Marchwj/shazam-from-garmin/releases), select the latest release, and download **SHAZAM.prg** under **Assets**. |
| The watch only charges | Try a USB data cable. Check that the PRG is directly inside `GARMIN/APPS` and that the watch is an Instinct 2. |
| **Requested** but no alert | Open Garmin Connect, check that it can sync, and look in Notification Center. Check Focus and notification permissions. |
| The alert arrives but music recognition never starts | Select **Connect** with the blue C as the source. The banner heading **Connect IQ** can be misleading. If the wording is localized, use `Shazam Remote` as the message filter. |
| The notification literally says “Artist” or “Title” | Replace the typed words with the blue variables from **Recognise Music**. |
| I enabled the optional watch alert but only see the song on my iPhone | Check Notification Center for **Shortcuts**, allow app notifications on the watch and check the watch’s notifications list. See [Garmin’s notification settings](https://support.garmin.com/en-US/?faq=TLeDN92ZU0AgN4df6HakwA). |
| It works only when unlocked | Run the shortcut once manually to grant permissions, then check **Allow Running When Locked** and any confirmation prompt. |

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
node tools/build.mjs test
```

To run the Monkey C tests, launch the Garmin simulator with the SDK's
`bin` directory and Java on PATH, then run
`monkeydo bin\Tests.prg instinct2 /t`. These tests cover launch behavior, GPS presses,
timeouts and late replies. Physical phone delivery requires the manual test.

</details>

## Set up the iPhone shortcut

### Install the ready-made shortcut

1. On your iPhone, **[download Garmin - Shazam.shortcut](https://raw.githubusercontent.com/Marchwj/shazam-from-garmin/main/shortcuts/Garmin%20-%20Shazam.shortcut)**. If it saves to your phone, open it in **Files → Downloads**.
2. Tap **Add Shortcut** (**Dodaj skrót** in the screenshot below).
3. Open **Shortcuts → Automation → Garmin - Shazam** and make sure the automation is **ON**.

<img src="docs/iphone/add-shortcut.png" width="300" alt="The Garmin - Shazam import screen with the blue Add Shortcut button labeled Dodaj skrót at the bottom">

The file includes the Garmin Connect trigger, music recognition, and a notification with the song title and artist. Grant any permissions iOS requests, then [test the setup](#test-the-complete-setup). You can skip the manual steps below.

### Manual setup (alternative)

**You can name the shortcut anything you like.** The screenshots use `Garmin - Shazam` as an example. The automation checks the text of the Connect notification, so changing the shortcut name has no effect.

#### 1. Open Shortcuts

Swipe down on the iPhone Home Screen and search for **Shortcuts**.
Tap the multicolored app icon on the left. The **Garmin - Shazam** tile in
the example appears after you create the shortcut.

<img src="docs/iphone/01-shortcuts.png" width="430" alt="Spotlight results with the multicolored Shortcuts app on the left">

Open **Library → All Shortcuts**, tap **+**, and choose a name.
You can find the shortcut under **Automation** once it has a trigger.

<img src="docs/iphone/02-library.png" width="360" alt="Shortcuts Library showing All Shortcuts at the top and Automation at the bottom">

#### 2. Choose the notification that starts Shazam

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

#### 3. Add music recognition

Add **Recognise Music** (or **Recognize Music**) to identify the song.
Turn on **Add to Library** to save the title and artist in your iPhone’s
[Shazam library](https://support.apple.com/en-is/guide/shazam/deva59a13320/web).
You can also see the result in Shazam’s iPhone notification when alerts are enabled.

**Only need the result on your iPhone?** Skip step 4 and [enable automatic
runs](#5-enable-automatic-runs). Shazam can save matches without the
**Show Notification** action.

#### 4. Send the song title and artist to your watch (optional)

For an extra alert on your Garmin, hold **MENU** on the watch and enable app
alerts under **Phone → Smart Notifications → General Use**. On your iPhone,
make sure **Shortcuts** alerts appear in Notification Center.

Return to the shortcut editor.
Add **Show Notification** immediately below **Recognise Music**.
Tap the blue disclosure arrow to show all fields.

1. **Artist in the body** — Tap the blue **Recognise Music** token beside **Show notification** and choose **Artist**. If the field is empty, press and hold it, tap **Select Variable**, and choose the output of **Recognise Music** first.
2. **Song title in the heading** — In the **Title** field, insert the same **Recognise Music** output again. Tap this second token and choose **Title**.
3. **Sound and attachment** — Set **Play Sound** to your preference and leave **Attachment** empty.

Compare the finished shortcut with this example. **Artist** and **Title**
should both be blue variable tokens. The watch will show the song name on
the first line and the performer below it.

<img src="docs/iphone/03-automation.png" width="390" alt="Complete shortcut with a Connect message filter, Recognise Music and Show Notification using Artist as the body and Title as the heading">

These illustrations were adapted from screenshots using AI to crop and blur unrelated details. For help with
the blue tokens, see [Apple’s variable guide](https://support.apple.com/guide/shortcuts/use-variables-apdd02c2780c/ios)
and [Show Notification](https://support.apple.com/en-ph/guide/shortcuts/apd2175adcab/ios).

**Optional no-match alert** — Turn off **Error If Not Recognised**, add **If** after **Recognise Music** and
select **has any value** for its result. Place the song notification inside
that branch. Under **Otherwise**, add a second notification with the title
**No match** and body **Try again closer to the music.**

#### 5. Enable automatic runs

Save and run the shortcut manually once with music playing. Grant the
permissions iOS requests for music recognition and notifications. Enable
the automation and turn off **Confirm Before Run** if shown. In the shortcut’s
**Info → Privacy** settings, enable **Allow Running When Locked** if you want
hands-free operation.

## Test the complete setup

1. Lock the iPhone and play a song nearby.
2. Open **Shazam Remote** on the watch. Leave the Connect prompt untouched.
3. When you see **Requested**, press **BACK**. Check the title and artist in the Shazam notification or open the Shazam library on your iPhone.
4. **If you added Show Notification**, also check the watch for a **Shortcuts** alert with the title and artist.

If a result is missing, use the [troubleshooting table](#troubleshooting) to check the relevant step.
