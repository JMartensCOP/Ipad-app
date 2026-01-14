# iPad Registratie en Beheer App

Productieklare webapp voor iPad registratie en beheer met role-based toegang.

## Tech Stack

- **Backend**: NestJS + TypeScript + Prisma
- **Database**: MariaDB
- **Frontend**: Next.js 14 (App Router) + TypeScript
- **Styling**: Custom RG design system

## Project Structuur

```
/
├── apps/
│   ├── api/          # NestJS backend
│   └── web/          # Next.js frontend
├── packages/
│   ├── ui/           # RG design system components
│   └── config/       # Shared configuration
└── prisma/           # Database schema & migrations
```

## Setup

> **Windows gebruikers:** Zie [WINDOWS_SETUP.md](./WINDOWS_SETUP.md) voor gedetailleerde Windows-specifieke instructies.

### 1. Install Dependencies

```bash
npm install
```

**Windows tip:** Als je fouten krijgt, probeer eerst:
```powershell
# In PowerShell
npm install --legacy-peer-deps
```

### 2. Database Setup

**Database Server:** `dynamices.nl:3306`

Eerst moet je de database en user aanmaken op de server. Zie `DATABASE_SETUP.md` voor gedetailleerde instructies.

Maak een `.env` bestand in `apps/api/` (kopieer van `.env.example`):

**Windows:** Je kunt het bestand aanmaken met:
- Notepad: `notepad apps\api\.env`
- VS Code: `code apps\api\.env`
- Of kopieer `.env.example` naar `.env` en pas aan

```env
DATABASE_URL="mysql://username:password@dynamices.nl:3306/database_name"
JWT_SECRET="your-secret-key-here"
JWT_EXPIRES_IN="7d"
PORT=3001
```

**Voorbeeld:**
```env
DATABASE_URL="mysql://ipad_user:mijn_wachtwoord@dynamices.nl:3306/ipad_registration"
JWT_SECRET="your-secret-key-change-in-production"
JWT_EXPIRES_IN="7d"
PORT=3001
```

### 3. Database Migrations

```bash
npm run db:migrate
```

**Windows alternatief (als bovenstaande niet werkt):**
```powershell
cd apps\api
npx prisma migrate dev
cd ..\..
```

### 4. Seed Database

```bash
npm run db:seed
```

**Windows alternatief:**
```powershell
cd apps\api
npx prisma db seed
cd ..\..
```

Dit maakt een admin gebruiker aan:
- Email: `admin@example.com`
- Password: `admin123`

### 5. Frontend Configuration

Maak een `.env.local` bestand in `apps/web/`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

**Windows:** Aanmaken met:
- Notepad: `notepad apps\web\.env.local`
- VS Code: `code apps\web\.env.local`

### 6. Start Development Servers

```bash
npm run dev
```

- Backend API: http://localhost:3001
- Frontend: http://localhost:3000

## Nginx Reverse Proxy Configuratie (Optioneel)

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Rollen

- **viewer**: Alleen zoeken/bekijken
- **operator**: Zoeken, aanmaken, wijzigen, printen
- **admin**: Alles + menu beheer + user management

## Features

- RG-code scanning/input
- iPad registratie wizard
- Label printing met QR-code
- Audit logging
- Admin CRUD voor alle opties
- User management
- Role-based toegang

## Development

### Database Studio

```bash
npm run db:studio
```

### Database Setup Details

Voor gedetailleerde database setup instructies, zie [DATABASE_SETUP.md](./DATABASE_SETUP.md)

### Build voor Productie

```bash
npm run build
```

