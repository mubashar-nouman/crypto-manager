# Crypto Portfolio Manager

A comprehensive cryptocurrency portfolio management application built with Next.js, ShadCN UI, and Supabase. Track your investments, record trades, and monitor your portfolio performance with real-time updates.

## Features

- 🔐 **Secure Authentication** - User authentication with Supabase Auth
- 📊 **Portfolio Overview** - Real-time portfolio valuation and performance metrics
- 💰 **Trade Management** - Add, edit, and track buy/sell transactions
- 📈 **Performance Tracking** - Calculate profit/loss and portfolio returns
- 📋 **Detailed Reports** - Formatted summaries and trade history tables
- 🎨 **Modern UI** - Beautiful, responsive interface with ShadCN components
- ☁️ **Cloud Storage** - Persistent data storage with Supabase

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript
- **UI Components**: ShadCN UI, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Real-time)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd portfolio-tracker
npm install
```

### 2. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Settings > API to get your project URL and anon key
3. Run the SQL schema in your Supabase SQL editor:

```sql
-- Copy and paste the contents of supabase-schema.sql
```

### 3. Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### Getting Started

1. **Sign Up/Login**: Create an account or sign in with your credentials
2. **Add Trades**: Record your cryptocurrency buy/sell transactions
3. **View Portfolio**: Monitor your current holdings and performance
4. **Track Performance**: See unrealized P&L and portfolio returns

### Adding Trades

1. Navigate to the dashboard
2. Fill out the "Add New Trade" form:
   - **Symbol**: Cryptocurrency symbol (e.g., BTC, ETH)
   - **Trade Type**: Buy or Sell
   - **Quantity**: Amount of cryptocurrency
   - **Price**: Price per unit in USD
   - **Date**: Trade execution date
   - **Notes**: Optional trade notes
3. Click "Add Trade" to save

### Portfolio Management

- **Automatic Updates**: Portfolio is automatically updated when you add trades
- **Real-time Valuation**: Current portfolio value and P&L calculations
- **Holdings Overview**: View all your cryptocurrency positions
- **Performance Metrics**: Track total invested, current value, and returns

## Database Schema

The application uses three main tables:

- **users**: User profiles and authentication data
- **trades**: Individual buy/sell transactions
- **portfolio**: Current holdings and performance data

## Security

- Row Level Security (RLS) enabled on all tables
- User data is isolated and secure
- Authentication handled by Supabase Auth
- All API calls are protected and user-specific

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please open an issue in the GitHub repository.