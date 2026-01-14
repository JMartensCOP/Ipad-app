# Database Setup Instructies

> **Windows gebruikers:** Alle commando's werken in PowerShell of Command Prompt. Gebruik backslashes (`\`) voor Windows paths waar nodig.

## Database Server Informatie

- **Host**: `dynamices.nl`
- **Port**: `3306`
- **Type**: MariaDB/MySQL

## Stap 1: Database en User Aanmaken

Voer de volgende SQL query uit als root gebruiker op de MariaDB server:

```sql
CREATE DATABASE IF NOT EXISTS ipad_registration CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; CREATE USER IF NOT EXISTS 'ipad_user'@'%' IDENTIFIED BY 'jouw_wachtwoord_hier'; GRANT ALL PRIVILEGES ON ipad_registration.* TO 'ipad_user'@'%'; FLUSH PRIVILEGES;
```

**Vervang:**
- `ipad_registration` → jouw database naam
- `ipad_user` → jouw username
- `jouw_wachtwoord_hier` → een sterk wachtwoord
- `%` → `localhost` als alleen lokaal, of specifiek IP/hostname voor remote toegang

## Stap 2: Environment Variabelen Configureren

Maak een `.env` bestand in `apps/api/` gebaseerd op `.env.example`:

**Windows methoden:**

1. **Met Notepad:**
   ```powershell
   notepad apps\api\.env
   ```

2. **Met VS Code:**
   ```powershell
   code apps\api\.env
   ```

3. **Met PowerShell (kopieer .env.example):**
   ```powershell
   Copy-Item apps\api\.env.example apps\api\.env
   # Pas daarna aan met notepad of code
   ```

```env
DATABASE_URL="mysql://ipad_user:jouw_wachtwoord@dynamices.nl:3306/ipad_registration"
JWT_SECRET="your-secret-key-change-in-production"
JWT_EXPIRES_IN="7d"
PORT=3001
```

**Voorbeeld:**
```env
DATABASE_URL="mysql://ipad_user:mijn_sterk_wachtwoord@dynamices.nl:3306/ipad_registration"
JWT_SECRET="super-secret-jwt-key-minimum-32-characters-long"
JWT_EXPIRES_IN="7d"
PORT=3001
```

## Stap 3: Database Migrations Uitvoeren

**Vanuit project root:**
```bash
npm run db:migrate
```

**Of handmatig (Windows):**
```powershell
cd apps\api
npx prisma migrate dev
cd ..\..
```

Dit maakt alle tabellen aan volgens het Prisma schema.

## Stap 4: Seed Data Laden

**Vanuit project root:**
```bash
npm run db:seed
```

**Of handmatig (Windows):**
```powershell
cd apps\api
npx prisma db seed
cd ..\..
```

Dit maakt:
- Admin gebruiker (admin@example.com / admin123)
- Alle standaard opties (types, generaties, gradings, etc.)
- Schadecodes

## Stap 5: Verificatie

Test de database connectie:

**Vanuit project root:**
```bash
npm run db:studio
```

**Of handmatig (Windows):**
```powershell
cd apps\api
npx prisma studio
cd ..\..
```

Dit opent Prisma Studio in je browser (meestal http://localhost:5555) waar je de database kunt bekijken en bewerken.

## Troubleshooting

### Connection Refused
- Controleer of de server `dynamices.nl` bereikbaar is op poort 3306
- Controleer firewall instellingen
- Verifieer dat MariaDB remote connections toestaat

### Access Denied
- Controleer username en password
- Verifieer dat de user rechten heeft op de database
- Controleer of de user toegang heeft vanaf jouw IP adres

### SSL/TLS Issues
Als je SSL nodig hebt, voeg toe aan DATABASE_URL:
```
DATABASE_URL="mysql://user:password@dynamices.nl:3306/database?sslaccept=strict"
```

