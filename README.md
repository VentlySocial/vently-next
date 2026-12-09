# Vently Next

A modern, full-stack application built with Next.js 15, React 19, TypeScript, and MongoDB.

## 🚀 Tech Stack

- **Framework:** Next.js 15.3.3 with App Router
- **Language:** TypeScript
- **UI Components:** 
  - Shadcn UI
  - Radix UI Primitives
  - Tailwind CSS 4
- **Database:** MongoDB with Mongoose
- **Authentication:** Custom JWT implementation
- **Communication:** Twilio integration
- **Development:** 
  - Turbopack for faster development
  - ESLint for code quality
  - TypeScript for type safety

## 📦 Project Structure

```
src/
├── app/          # Next.js App Router pages and layouts
├── components/   # Reusable React components
├── configs/      # Application configuration
├── dal/          # Data Access Layer
├── infrastructure/ # Infrastructure setup
├── lib/          # Utility functions and shared logic
├── types/        # TypeScript type definitions
└── middleware.ts # Next.js middleware
```

## 🛠️ Getting Started

### Prerequisites

- Node.js (Latest LTS version recommended)
- MongoDB
- Docker (optional, for containerized development)

### Installation

1. Clone the repository:
   ```bash
   git clone [repository-url]
   cd vently-next
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Create a `.env.local` file in the root directory with the following variables:
   ```
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   TWILIO_ACCOUNT_SID=your_twilio_sid
   TWILIO_AUTH_TOKEN=your_twilio_token
   ```

### Development

Run the development server with Turbopack:
```bash
npm run dev
```

To run the local mongo-express admin interface, load these values from the
approved developer secret store into your environment:

```bash
MONGO_EXPRESS_MONGODB_URL=mongodb://<username>:<password>@ssh-proxy:27017/?ssl=true&retryWrites=false
MONGO_EXPRESS_BASICAUTH_USERNAME=<admin-interface-username>
MONGO_EXPRESS_BASICAUTH_PASSWORD=<admin-interface-password>
```

Then run `npm run mongo-express` and open `http://127.0.0.1:8081`. The database
tunnel is available only to the Compose services; use `connect-local.sh` when a
local database client needs a loopback-only tunnel.

### Production Build

```bash
npm run build
npm start
```

### Docker Deployment

Build and run with Docker Compose:
```bash
docker-compose up --build
```

## 🔧 Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Create production build
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## 🏗️ Architecture

- **Server Components:** Leveraging Next.js App Router for optimal performance
- **Data Access:** MongoDB with Mongoose for data persistence
- **Authentication:** JWT-based authentication with middleware protection
- **UI Components:** Component-driven development with Shadcn UI and Radix
- **Styling:** Utility-first CSS with Tailwind

## 📝 License

[Add your license information here]

## 🤝 Contributing

[Add contribution guidelines here]
