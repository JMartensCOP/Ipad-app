# Database Migration Problemen Oplossen

## Probleem: Database Toegang Geweigerd

Als je de fout ziet: `User was denied access on the database`, betekent dit dat:

1. **De database/user bestaat nog niet** - Je moet deze eerst aanmaken op de server
2. **De credentials kloppen niet** - Controleer je `.env` bestand
3. **Geen CREATE DATABASE rechten** - Voor shadow database

## Oplossing 1: Database en User Aanmaken (Aanbevolen)

Eerst moet je de database en user aanmaken op `dynamices.nl:3306`.

**Optie A: Via MySQL/MariaDB client:**
```bash
mysql -h dynamices.nl -P 3306 -u root -p
```

Dan voer je uit:
```sql
CREATE DATABASE IF NOT EXISTS ipad_registration CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'ipad_user'@'%' IDENTIFIED BY 'jouw_wachtwoord';
GRANT ALL PRIVILEGES ON ipad_registration.* TO 'ipad_user'@'%';
FLUSH PRIVILEGES;
```

**Optie B: Via phpMyAdmin of ander database management tool:**
- Log in op je database server
- Maak database `ipad_registration` aan
- Maak user `ipad_user` aan met wachtwoord
- Geef alle rechten op `ipad_registration` database

## Oplossing 2: Gebruik `prisma db push` (Sneller, geen migrations)

Als je geen CREATE DATABASE rechten hebt of snel wilt testen:

```powershell
cd apps\api
npx prisma db push
```

Dit maakt de tabellen direct aan zonder migrations. **Let op:** Dit is voor development, niet voor productie!

## Oplossing 3: Controleer .env Bestand

Zorg dat je `.env` bestand in `apps\api\` correct is:

```env
DATABASE_URL="mysql://ipad_user:jouw_wachtwoord@dynamices.nl:3306/ipad_registration"
```

**Test de connectie:**
```powershell
cd apps\api
npx prisma db pull
```

Als dit werkt, is je connectie goed.

## Oplossing 4: Migrate zonder Shadow Database

Als je geen CREATE DATABASE rechten hebt, gebruik:

```powershell
cd apps\api
npx prisma migrate dev --skip-seed
```

Of gebruik `prisma db push` zoals hierboven.

## Na Succesvolle Setup

Zodra de database werkt:

```powershell
# Migrations (als je CREATE DATABASE rechten hebt)
npm run db:migrate

# Of gebruik db push (als je geen CREATE rechten hebt)
cd apps\api
npx prisma db push

# Seed data
npm run db:seed
```

