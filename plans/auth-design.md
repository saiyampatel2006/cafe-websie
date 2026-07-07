# Admin Authentication System Design

## Overview
Design a simple authentication system to secure the coffee shop admin panel and protect customer order data.

## Problem Statement
The current implementation exposes:
- Order creation endpoint (`POST /api/orders`) without authentication
- Order retrieval endpoint (`GET /api/orders`) without authentication
- Admin panel accessible to anyone with `/admin` URL

## Authentication Flow

```mermaid
sequenceDiagram
    participant User
    participant Browser
    participant Server
    participant Database
    
    User->>Browser: Access /admin
    Browser->>Server: GET /admin
    Server->>Browser: Return login.html (not authenticated)
    
    User->>Browser: Submit credentials
    Browser->>Server: POST /api/login
    Server->>Database: Verify credentials
    Database->>Server: Return user data
    Server->>Browser: Set session cookie + redirect to admin.html
    
    User->>Browser: Access /admin (with session)
    Browser->>Server: GET /admin + Cookie
    Server->>Browser: Return admin.html (authenticated)
    
    User->>Browser: Fetch orders
    Browser->>Server: GET /api/orders + Cookie
    Server->>Browser: Return orders (authorized)
```

## Proposed Solution

### 1. Login Page (`login.html`)
- Simple username/password form
- Styled to match coffee shop theme
- POST credentials to `/api/login`

### 2. Session-Based Authentication
- Use `express-session` for session management
- Store sessions in memory (for simplicity) or SQLite
- HttpOnly cookies for security

### 3. Authentication Middleware
```javascript
function requireAuth(req, res, next) {
  if (req.session && req.session.authenticated) {
    next();
  } else {
    res.redirect('/login.html');
  }
}
```

### 4. Protected Routes
| Route | Method | Protection |
|-------|--------|------------|
| `/admin` | GET | Require auth |
| `/admin.html` | GET | Require auth |
| `/api/orders` | GET | Require auth |
| `/api/orders/:id/status` | PUT | Require auth |
| `/api/products` | POST, PUT, DELETE | Require auth |

### 5. Public Routes (No Auth Required)
| Route | Method | Purpose |
|-------|--------|---------|
| `/` | GET | API health check |
| `/login.html` | GET | Login page |
| `/api/login` | POST | Authenticate |
| `/api/logout` | POST | Clear session |
| `/api/orders` | POST | Create order (public for customers) |
| `/api/products` | GET | View products (public) |

## Implementation Plan

### Phase 1: Basic Authentication
1. Create `login.html` with styled form
2. Add `express-session` to dependencies
3. Create login/logout API endpoints
4. Add authentication middleware in `server.js`
5. Protect admin routes

### Phase 2: Enhancements (Optional)
- Add password hashing with bcrypt
- Add "Remember Me" functionality
- Add session timeout
- Add rate limiting on login attempts
- Add admin user management (create/update/delete admins)

## Security Considerations

1. **Password Storage**: Use bcrypt for password hashing
2. **Session Security**: 
   - HttpOnly cookies (no XSS access)
   - Secure cookies in production
   - Session expiration
3. **Default Credentials**: Change default admin password
4. **HTTPS**: Use HTTPS in production

## Files to Create/Modify

| Action | File | Description |
|--------|------|-------------|
| Create | `login.html` | Admin login page |
| Modify | `server.js` | Add session + auth middleware |
| Modify | `admin.html` | Add logout button |
| Create | `plans/auth-design.md` | This document |

## Default Admin Credentials
- Username: `admin`
- Password: `coffee2024` (should be changed)

> **Note**: These credentials should be changed on first login or stored in environment variables for production.
