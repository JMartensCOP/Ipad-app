# Windows Setup Gids

Deze gids bevat Windows-specifieke instructies voor het opzetten van de iPad Registratie App.

## Vereisten

1. **Node.js** (versie 18 of hoger)
   - Download van: https://nodejs.org/
   - Installeer de LTS versie
   - Verifieer installatie: `node --version` en `npm --version`

2. **Git** (optioneel, voor versiebeheer)
   - Download van: https://git-scm.com/download/win

3. **Code Editor** (aanbevolen: VS Code)
   - Download van: https://code.visualstudio.com/

## Terminal Keuze

Je kunt kiezen tussen:
- **PowerShell** (aanbevolen) - Modern, krachtig
- **Command Prompt (CMD)** - Klassiek, werkt ook
- **Git Bash** - Linux-achtige omgeving

## Stap-voor-stap Setup

### 1. Project Openen

**Met VS Code:**
```powershell
code C:\Users\Joey\Pictures\Ipad-app
```

**Of navigeer naar de map:**
```powershell
cd C:\Users\Joey\Pictures\Ipad-app
```

### 2. Dependencies Installeren

```powershell
npm install
```

**Als je fouten krijgt:**
```powershell
npm install --legacy-peer-deps
```

### 3. Environment Bestanden Aanmaken

**Backend (.env):**
```powershell
# Optie 1: Met Notepad
notepad apps\api\.env

# Optie 2: Met VS Code
code apps\api\.env

# Optie 3: Kopieer example
Copy-Item apps\api\.env.example apps\api\.env
```

Vul in `apps\api\.env`:
```env
DATABASE_URL="mysql://username:password@dynamices.nl:3306/database_name"
JWT_SECRET="your-secret-key-here"
JWT_EXPIRES_IN="7d"
PORT=3001
```

**Frontend (.env.local):**
```powershell
# Met Notepad
notepad apps\web\.env.local

# Of met VS Code
code apps\web\.env.local
```

Vul in `apps\web\.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 4. Database Setup

Zie [DATABASE_SETUP.md](./DATABASE_SETUP.md) voor database configuratie.

**Migrations uitvoeren:**
```powershell
npm run db:migrate
```

**Seed data laden:**
```powershell
npm run db:seed
```

### 5. Development Servers Starten

**Beide servers tegelijk:**
```powershell
npm run dev
```

Dit start:
- Backend API op http://localhost:3001
- Frontend op http://localhost:3000

**Individueel starten:**

Backend:
```powershell
cd apps\api
npm run dev
```

Frontend (nieuwe terminal):
```powershell
cd apps\web
npm run dev
```

## Veelvoorkomende Windows Issues

### Path Issues

Als je problemen hebt met paths, gebruik altijd backslashes (`\`) in PowerShell/CMD:
```powershell
cd apps\api
```

### Permissie Issues

Als je "permission denied" errors krijgt:
1. Run PowerShell/CMD als Administrator
2. Of gebruik: `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`

### Port Already in Use

Als poort 3000 of 3001 al in gebruik is:
```powershell
# Zoek welke process poort gebruikt
netstat -ano | findstr :3001

# Stop het proces (vervang PID met het nummer)
taskkill /PID <PID> /F
```

### Prisma Issues

Als Prisma niet werkt:
```powershell
# Herinstalleer Prisma
cd apps\api
npm install prisma @prisma/client --save-dev
npx prisma generate
```

### Node Modules Issues

Als je problemen hebt met node_modules:
```powershell
# Verwijder en herinstalleer
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
```

## Handige Commando's

**Database Studio openen:**
```powershell
npm run db:studio
```

**Build voor productie:**
```powershell
npm run build
```

**Linting:**
```powershell
npm run lint
```

## Tips

1. **Gebruik VS Code** - Beste ervaring voor development
2. **PowerShell ISE of Windows Terminal** - Betere terminal ervaring
3. **Git Bash** - Als je Linux commando's gewend bent
4. **WSL2** - Voor een volledige Linux omgeving (optioneel)

## Hulp Nodig?

- Check de [README.md](./README.md) voor algemene instructies
- Check [DATABASE_SETUP.md](./DATABASE_SETUP.md) voor database setup
- Controleer console output voor specifieke errors

