# WhatsApp Electron
WhatsApp Client built on Electron with multi-account support!<br>
Tested on Linux and Windows.

## Compilation and Usage

Requires:

- Nodejs **>= v24**
- npm
- git

Run:

```bash

# Clone the repo
git clone https://github.com/dagmoller/whatsapp-electron.git

# Move to whatsapp-electron directory
cd whatsapp-electron

# Install dependencies
npm install

# Start the app
npm run start
```

## Opening `whatsapp://` links

Links are opened in the active account (the last one used, or the first one when the app starts):

- `whatsapp://send?phone=5511999999999`
- `whatsapp://send?phone=5511999999999&text=Hello`
- `whatsapp://send?text=Hello`
- `whatsapp://chat?code=<group invite code>`

The equivalent `https://wa.me`, `https://api.whatsapp.com` and `https://chat.whatsapp.com` links are also accepted as a command line argument.

> Links with text or group invites reload the active account.

**Windows:** use the menu *Help > Set as default app for whatsapp:// links*.

**Linux:** create `~/.local/share/applications/whatsapp-electron.desktop`, adjusting the `Exec` path:

```ini
[Desktop Entry]
Type=Application
Name=WhatsApp Electron
Exec=/path/to/whatsapp-electron %u
Terminal=false
MimeType=x-scheme-handler/whatsapp;
```

Then set it as the default handler:

```bash
xdg-mime default whatsapp-electron.desktop x-scheme-handler/whatsapp
```
