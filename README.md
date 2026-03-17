# ShelbyMail

Decentralized webmail built on Aptos blockchain and Shelby Protocol. Send encrypted on-chain messages between Aptos wallets, receive emails from anyone, or send emails to any address — all powered by your own SMTP server.

**Live demo:** [https://mail.shelmail.xyz](https://mail.shelmail.xyz)

![ShelbyMail Login](public/screenshots/login.png)

## Features

- **Wallet Login** — Authenticate with Petra (Aptos wallet), no passwords or accounts
- **Custom Email Address** — Claim a unique `yourname@shelmail.xyz` address on first login
- **Send & Receive Email** — Full SMTP integration: send to Gmail/Outlook/any address, receive replies back
- **On-chain Messaging** — Send messages between Aptos wallets, stored via Shelby Protocol
- **E2E Encryption** — Messages encrypted with TweetNaCl box (Curve25519-XSalsa20-Poly1305)
- **Gmail-inspired UI** — Clean, familiar interface with search, compose, inbox, and sent folders
- **Key Derivation** — Encryption keypair derived from wallet signature, no extra keys to manage
- **Self-Hosted** — Runs on your own server with Postfix + OpenDKIM for full email deliverability

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Styling | Tailwind CSS 4 |
| Blockchain | Aptos (testnet) |
| Storage | Shelby Protocol (blob storage) |
| Encryption | TweetNaCl |
| Database | better-sqlite3 |
| Email (outbound) | Nodemailer + Postfix + OpenDKIM |
| Email (inbound) | Postfix pipe transport + mailparser |

## Project Structure

```
shelbymail/
├── app/
│   ├── layout.js              # Root layout
│   ├── page.js                # Redirects to /inbox
│   ├── globals.css            # Tailwind + Gmail-style base styles
│   ├── icon.svg               # Favicon
│   ├── inbox/page.js          # Inbox view
│   ├── sent/page.js           # Sent messages view
│   ├── compose/page.js        # Compose new message
│   ├── message/[id]/page.js   # Single message view
│   └── api/
│       ├── messages/route.js       # GET inbox/sent messages
│       ├── messages/send/route.js  # POST save message to DB
│       ├── messages/[id]/route.js  # GET/DELETE single message
│       ├── send-email/route.js     # POST send email via SMTP
│       ├── username/route.js       # GET/POST claim email username
│       └── incoming/route.js       # GET/DELETE received emails
├── components/
│   ├── AppProviders.jsx       # Wallet + Mail context wrapper
│   ├── AppShell.jsx           # Layout shell (sidebar + header)
│   ├── ConnectWalletScreen.jsx # Login screen
│   ├── UsernameSetup.jsx      # First-time email address setup
│   ├── MailContext.jsx        # Mail state + incoming email polling
│   ├── WalletProvider.jsx     # Aptos wallet adapter config
│   ├── layout/
│   │   ├── Header.jsx         # Top bar with search + profile
│   │   └── Sidebar.jsx        # Navigation + compose button
│   └── mail/
│       ├── ComposeForm.jsx    # Send to wallet or email
│       ├── MessageList.jsx    # Gmail-style message rows
│       └── MessageView.jsx    # Read single message + reply
├── lib/
│   ├── crypto.js              # TweetNaCl encrypt/decrypt/keygen
│   ├── db.js                  # SQLite database (messages + users)
│   ├── shelby.js              # Shelby Protocol blob store/load
│   └── store.js               # localStorage (client-side)
├── scripts/
│   └── incoming-mail.js       # Postfix pipe: parse + save incoming email
├── shims/
│   └── aptos-connect-shim.js  # Shim for unused Aptos Connect plugin
├── package.json
├── next.config.mjs
├── postcss.config.mjs
├── jsconfig.json
└── .env.example
```

## Getting Started

### Prerequisites

- Node.js 20+
- build-essential (Linux, for better-sqlite3 native compilation)

### Install and Run

```bash
git clone https://github.com/dieutx/shelbymail.git
cd shelbymail
cp .env.example .env.local    # Edit with your SMTP settings
npm install --legacy-peer-deps
npm run build
npm start
```

The app runs on `http://localhost:3000`.

For development with hot reload:

```bash
npm run dev
```

### Environment Variables

Copy `.env.example` to `.env.local` and configure:

```env
SMTP_HOST=127.0.0.1       # Your SMTP server address
SMTP_PORT=25               # SMTP port (25, 465, or 587)
MAIL_DOMAIN=yourdomain.com # Domain for email addresses
```

## Production Deployment

### 1. Build and Run with PM2

```bash
npm install --legacy-peer-deps
npm run build
npm install -g pm2
pm2 start npm --name "shelbymail" -- start
pm2 save
pm2 startup
```

### 2. Nginx Reverse Proxy

Create `/etc/nginx/sites-available/shelbymail`:

```nginx
server {
    server_name yourdomain.com www.yourdomain.com;
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
    listen 80;
}
```

```bash
ln -s /etc/nginx/sites-available/shelbymail /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
```

### 3. SSL with Let's Encrypt

```bash
apt install -y certbot python3-certbot-nginx
certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

### 4. Self-Hosted SMTP (Postfix + OpenDKIM)

Install:

```bash
apt install -y postfix opendkim opendkim-tools
```

Configure Postfix (`/etc/postfix/main.cf`):

```
myhostname = mail.yourdomain.com
mydomain = yourdomain.com
myorigin = yourdomain.com
mydestination = yourdomain.com, mail.yourdomain.com, localhost
inet_interfaces = all
smtp_tls_security_level = may
milter_protocol = 6
milter_default_action = accept
smtpd_milters = inet:localhost:8891
non_smtpd_milters = inet:localhost:8891
transport_maps = hash:/etc/postfix/transport
```

Set up transport pipe for incoming mail:

```bash
# /etc/postfix/transport
yourdomain.com    shelbymail:

postmap /etc/postfix/transport
```

Add to `/etc/postfix/master.cf`:

```
shelbymail unix -       n       n       -       -       pipe
  flags=DRX user=nobody argv=/usr/bin/node /path/to/shelbymail/scripts/incoming-mail.js
```

Generate DKIM keys:

```bash
mkdir -p /etc/opendkim/keys/yourdomain.com
opendkim-genkey -b 2048 -d yourdomain.com -D /etc/opendkim/keys/yourdomain.com -s mail
chown -R opendkim:opendkim /etc/opendkim
```

Configure OpenDKIM key and signing tables:

```bash
# /etc/opendkim/key.table
mail._domainkey.yourdomain.com    yourdomain.com:mail:/etc/opendkim/keys/yourdomain.com/mail.private

# /etc/opendkim/signing.table
*@yourdomain.com    mail._domainkey.yourdomain.com

# /etc/opendkim/trusted.hosts
127.0.0.1
localhost
yourdomain.com
```

Set `Socket inet:8891@localhost` in `/etc/opendkim.conf`, then:

```bash
systemctl restart opendkim postfix
systemctl enable opendkim postfix
```

### 5. DNS Records

Add these at your domain registrar:

| Type | Name | Value |
|------|------|-------|
| A | @ | Your server IP |
| A | mail | Your server IP |
| MX | @ | `10 mail.yourdomain.com` |
| TXT | @ | `v=spf1 ip4:YOUR_IP -all` |
| TXT | mail._domainkey | Contents of `/etc/opendkim/keys/yourdomain.com/mail.txt` |
| TXT | _dmarc | `v=DMARC1; p=none; rua=mailto:admin@yourdomain.com` |

Also set a **PTR (reverse DNS)** record with your hosting provider pointing your IP to `mail.yourdomain.com`.

## How It Works

### Email Address Setup

1. User connects Petra wallet at [mail.shelmail.xyz](https://mail.shelmail.xyz)
2. On first login, a modal prompts to claim a username (e.g. `alice`)
3. This creates a permanent email address: `alice@shelmail.xyz`
4. The username is stored in SQLite and can only be set once

### Sending Email

1. User composes a message with their `username@shelmail.xyz` as the sender
2. If the recipient is an email address, it sends via Postfix SMTP with DKIM signing
3. If the recipient is an Aptos wallet address, it sends on-chain (encrypted if possible)

### Receiving Email

1. External email (e.g. from Gmail) arrives at the server on port 25
2. Postfix accepts mail for `@shelmail.xyz` and pipes it to `scripts/incoming-mail.js`
3. The script parses the email with `mailparser` and saves it to the SQLite `incoming` table
4. The app polls `/api/incoming` every 15 seconds and displays new mail in the inbox

### Wallet-to-Wallet Encryption

1. App derives a NaCl keypair from a wallet signature
2. Messages are encrypted with the recipient's public key using TweetNaCl box
3. Only the recipient can decrypt with their derived private key

## Notes

- Use `--legacy-peer-deps` for npm install due to Aptos SDK peer dependency conflicts
- `better-sqlite3` requires `build-essential` on Linux for native compilation
- Shelby SDK is on testnet; API may change
- The build uses webpack (`next build --webpack`) because Turbopack has alias resolution issues with the Aptos Connect shim
- Incoming mail requires port 25 open and proper MX records pointing to your server

## License

MIT
