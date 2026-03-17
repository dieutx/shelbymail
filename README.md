# ShelbyMail

Decentralized webmail built on Aptos blockchain and Shelby Protocol. Send encrypted on-chain messages between Aptos wallets or send emails to any address via your own SMTP server.

## Features

- **Wallet Login** - Authenticate with Petra (Aptos wallet), no passwords or accounts
- **On-chain Messaging** - Send messages between Aptos wallets, stored via Shelby Protocol
- **E2E Encryption** - Messages encrypted with TweetNaCl box (Curve25519-XSalsa20-Poly1305)
- **Outbound Email** - Send to Gmail, Outlook, or any email address via self-hosted SMTP
- **Key Derivation** - Encryption keypair derived from wallet signature, no extra keys to manage
- **Local + Server Storage** - Client-side localStorage for wallet messages, SQLite for API messages

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Styling | Tailwind CSS 4 |
| Blockchain | Aptos (testnet) |
| Storage | Shelby Protocol (blob storage) |
| Encryption | TweetNaCl |
| Database | better-sqlite3 |
| Email | Nodemailer (self-hosted SMTP) |

## Project Structure

```
shelbymail/
├── app/
│   ├── layout.js              # Root layout
│   ├── page.js                # Redirects to /inbox
│   ├── globals.css            # Tailwind imports + base styles
│   ├── inbox/page.js          # Inbox view
│   ├── sent/page.js           # Sent messages view
│   ├── compose/page.js        # Compose new message
│   ├── message/[id]/page.js   # Single message view
│   └── api/
│       ├── messages/route.js       # GET inbox/sent messages
│       ├── messages/send/route.js  # POST save message to DB
│       ├── messages/[id]/route.js  # GET/DELETE single message
│       └── send-email/route.js     # POST send email via SMTP
├── components/
│   ├── AppProviders.jsx       # Wallet + Mail context wrapper
│   ├── AppShell.jsx           # Layout shell (sidebar + header)
│   ├── ConnectWalletScreen.jsx # Login screen
│   ├── MailContext.jsx        # Mail state management
│   ├── WalletProvider.jsx     # Aptos wallet adapter config
│   ├── layout/
│   │   ├── Header.jsx         # Top bar with wallet address
│   │   └── Sidebar.jsx        # Navigation sidebar
│   └── mail/
│       ├── ComposeForm.jsx    # Send to wallet or email
│       ├── MessageList.jsx    # Message list component
│       └── MessageView.jsx    # Read single message
├── lib/
│   ├── crypto.js              # TweetNaCl encrypt/decrypt/keygen
│   ├── db.js                  # SQLite database (server-side)
│   ├── shelby.js              # Shelby Protocol blob store/load
│   └── store.js               # localStorage (client-side)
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
SMTP_FROM=mail@example.com # Sender email address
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
myhostname = yourdomain.com
mydomain = yourdomain.com
myorigin = yourdomain.com
mydestination = yourdomain.com, localhost
inet_interfaces = loopback-only
smtp_tls_security_level = may
milter_protocol = 6
milter_default_action = accept
smtpd_milters = inet:localhost:8891
non_smtpd_milters = inet:localhost:8891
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
| A | www | Your server IP |
| TXT | @ | `v=spf1 ip4:YOUR_IP -all` |
| TXT | mail._domainkey | Contents of `/etc/opendkim/keys/yourdomain.com/mail.txt` |
| TXT | _dmarc | `v=DMARC1; p=none; rua=mailto:admin@yourdomain.com` |

Also set a **PTR (reverse DNS)** record with your hosting provider pointing your IP to your domain.

## How It Works

### Wallet-to-Wallet Messaging

1. User connects Petra wallet
2. App derives an encryption keypair from a wallet signature
3. When sending to an Aptos address, the message is encrypted with the recipient's public key using TweetNaCl box
4. Message metadata is stored locally; blob data goes to Shelby Protocol on testnet
5. Recipient decrypts with their derived keypair

### Wallet-to-Email

1. User enters an email address in the compose form
2. The app calls `/api/send-email` which sends via the local Postfix SMTP server
3. Postfix signs the email with DKIM before delivery

## Notes

- Use `--legacy-peer-deps` for npm install due to Aptos SDK peer dependency conflicts
- `better-sqlite3` requires `build-essential` on Linux for native compilation
- Shelby SDK is on testnet; API may change
- The build uses webpack (`next build --webpack`) because Turbopack has alias resolution issues with the Aptos Connect shim

## License

MIT
