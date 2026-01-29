# AIxploria Clone - API Contracts

## Overview
This document captures the API contracts for the AIxploria clone - an AI tools directory platform.

## API Endpoints

### 1. Tools API

#### GET /api/tools
Get all AI tools with optional filtering
- Query params: `search`, `category`, `pricing`, `verified`, `page`, `limit`
- Response: `{ tools: Tool[], total: number, page: number, totalPages: number }`

#### GET /api/tools/:id
Get single tool by ID
- Response: `Tool`

#### GET /api/tools/featured
Get featured tools
- Response: `Tool[]`

#### POST /api/tools
Submit a new tool (requires auth)
- Body: `{ name, description, url, category, pricing, icon? }`
- Response: `Tool`

#### PUT /api/tools/:id/upvote
Upvote a tool
- Response: `{ upvotes: number }`

### 2. Categories API

#### GET /api/categories
Get all categories with tool counts
- Response: `Category[]`

### 3. User API

#### POST /api/auth/register
Register new user
- Body: `{ email, password, name }`
- Response: `{ user: User, token: string }`

#### POST /api/auth/login
Login user
- Body: `{ email, password }`
- Response: `{ user: User, token: string }`

#### GET /api/users/favorites
Get user's favorite tools (requires auth)
- Response: `Tool[]`

#### POST /api/users/favorites/:toolId
Add tool to favorites (requires auth)
- Response: `{ success: boolean }`

### 4. Reviews API

#### GET /api/tools/:id/reviews
Get reviews for a tool
- Response: `Review[]`

#### POST /api/tools/:id/reviews
Add review (requires auth)
- Body: `{ rating: 1-5, comment: string }`
- Response: `Review`

### 5. Newsletter API

#### POST /api/newsletter/subscribe
Subscribe to newsletter
- Body: `{ email }`
- Response: `{ success: boolean }`

## Data Models

### Tool
```
{
  id: string
  name: string
  description: string
  url: string
  icon: string
  category: string
  pricing: 'free' | 'freemium' | 'paid' | 'free-trial'
  upvotes: number
  verified: boolean
  goldVerified: boolean
  featured: boolean
  createdAt: datetime
  updatedAt: datetime
}
```

### Category
```
{
  id: string
  name: string
  slug: string
  count: number
}
```

### User
```
{
  id: string
  email: string
  name: string
  password: string (hashed)
  favorites: string[] (tool IDs)
  createdAt: datetime
}
```

### Review
```
{
  id: string
  toolId: string
  userId: string
  userName: string
  rating: number (1-5)
  comment: string
  createdAt: datetime
}
```

### NewsletterSubscriber
```
{
  id: string
  email: string
  subscribedAt: datetime
}
```

## Mock Data to Replace
- `featuredTools` -> GET /api/tools/featured
- `latestAITools` -> GET /api/tools?sort=latest&limit=10
- `aixploriaSelection` -> GET /api/tools?featured=true&limit=10
- `superTools` -> GET /api/tools?category=SuperTools&limit=10
- `aiChatAssistant` -> GET /api/tools?category=AI Chat & Assistant&limit=10
- `categories` -> GET /api/categories
- `trendingCategories` -> GET /api/categories?trending=true
- `bonusItems` -> Static data (no backend needed)
- `platformLogos` -> Static data (no backend needed)

## Frontend Integration
1. Replace mock imports with API calls using axios
2. Add loading states and error handling
3. Implement user authentication context
4. Add favorites functionality for logged-in users
