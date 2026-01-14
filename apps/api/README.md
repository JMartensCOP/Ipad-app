# API Backend

NestJS backend voor iPad registratie app.

## Setup

1. Installeer dependencies:
```bash
npm install
```

2. Maak `.env` bestand:
```env
DATABASE_URL="mysql://user:password@host:port/database"
JWT_SECRET="your-secret-key-here"
JWT_EXPIRES_IN="7d"
PORT=3001
```

3. Run migrations:
```bash
npx prisma migrate dev
```

4. Seed database:
```bash
npx prisma db seed
```

5. Start development server:
```bash
npm run dev
```

## Endpoints

- `POST /auth/login` - Login
- `GET /devices/:rg` - Get device by RG code
- `POST /devices` - Create device
- `PATCH /devices/:rg` - Update device
- `POST /devices/:rg/print` - Log print action
- `GET /options` - Get all option categories
- `GET /options/:category` - Get options for category
- `POST /options/:category` - Create option (admin only)
- `PATCH /options/:category/:id` - Update option (admin only)
- `DELETE /options/:category/:id` - Delete option (admin only)
- `GET /users` - Get all users (admin only)
- `POST /users` - Create user (admin only)
- `PATCH /users/:id` - Update user (admin only)
- `DELETE /users/:id` - Delete user (admin only)

