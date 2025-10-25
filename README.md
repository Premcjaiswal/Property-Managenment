# Property Management System

A comprehensive full-stack property management application designed for property owners and tenants to manage properties, rent payments, maintenance requests, and tenant information.

## Features

### For Property Owners

- **Property Management**: Create, view, edit, and delete properties with complete address details, photos, rent amount, size, type, and amenities
- **Tenant Management**: Add tenants to properties, track lease periods, deposits, move-in/move-out dates
- **Rent Invoice Management**: Generate individual or bulk rent invoices, track payment statuses, late fees, and payment methods
- **Maintenance Request Management**: View all maintenance requests, update status, assign contractors, track costs
- **Owner Dashboard**: View statistics and recent activities across all properties

### For Tenants

- **Tenant Dashboard**: View current rental property and rent information
- **Rent Payment**: View rent invoices, submit payment proof, track payment history
- **Maintenance Requests**: Create and track maintenance requests with priority levels and categories
- **Property Information**: View details of the rented property

### Authentication & User Management

- User registration with role selection (Owner/Tenant)
- Secure JWT-based authentication
- User profile management with password updates
- ID proof verification system

## Technology Stack

### Backend
- **Runtime**: Node.js with Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt.js
- **API**: RESTful architecture

### Frontend
- **Framework**: React 18
- **Routing**: React Router v6
- **Styling**: Tailwind CSS with custom components
- **Animation**: Framer Motion
- **HTTP Client**: Axios
- **UI Library**: React Bootstrap + Custom UI Components

## Project Structure

```
Property Management/
├── backend/
│   ├── config/
│   │   └── db.js                    # MongoDB connection
│   ├── controllers/                 # Business logic
│   │   ├── userController.js
│   │   ├── propertyController.js
│   │   ├── tenantController.js
│   │   ├── maintenanceController.js
│   │   └── rentController.js
│   ├── middleware/
│   │   └── authMiddleware.js        # JWT authentication
│   ├── models/                      # MongoDB schemas
│   │   ├── User.js
│   │   ├── Property.js
│   │   ├── Tenant.js
│   │   ├── Maintenance.js
│   │   └── RentInvoice.js
│   ├── routes/                      # API routes
│   │   ├── userRoutes.js
│   │   ├── propertyRoutes.js
│   │   ├── tenantRoutes.js
│   │   ├── maintenanceRoutes.js
│   │   └── rentRoutes.js
│   ├── utils/
│   │   └── generateToken.js         # JWT token generation
│   ├── .env                         # Environment variables
│   ├── package.json
│   └── server.js                    # Entry point
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── layout/              # Layout components
    │   │   └── ui/                  # Reusable UI components
    │   ├── screens/
    │   │   ├── owner/               # Owner-specific screens
    │   │   ├── tenant/              # Tenant-specific screens
    │   │   ├── HomeScreen.js
    │   │   ├── LoginScreen.js
    │   │   ├── RegisterScreen.js
    │   │   └── ProfileScreen.js
    │   ├── App.js                   # Main app with routes
    │   ├── index.js                 # Entry point
    │   └── index.css                # Global styles
    ├── package.json
    └── tailwind.config.js
```

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd "Property Managenment/backend"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the backend directory:
   ```
   NODE_ENV=development
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/property-management
   JWT_SECRET=your_jwt_secret_key_change_this_in_production
   CLIENT_BASE_URL=http://localhost:3000
   ```

4. Start the backend server:
   ```bash
   npm start
   ```
   
   For development with auto-restart:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd "Property Managenment/frontend"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. (Optional) Create a `.env` file in the frontend directory:
   ```
   REACT_APP_API_BASE_URL=http://localhost:5000
   ```

4. Start the frontend development server:
   ```bash
   npm start
   ```

The application will be available at `http://localhost:3000`

## API Endpoints

### User Routes
- `POST /api/users` - Register new user
- `POST /api/users/login` - Login user
- `GET /api/users/profile` - Get user profile (protected)
- `PUT /api/users/profile` - Update user profile (protected)

### Property Routes
- `POST /api/properties` - Create property (Owner)
- `GET /api/properties` - Get owner's properties (Owner)
- `GET /api/properties/available` - Get available properties
- `GET /api/properties/:id` - Get property by ID
- `PUT /api/properties/:id` - Update property (Owner)
- `DELETE /api/properties/:id` - Delete property (Owner)

### Tenant Routes
- `POST /api/tenants` - Create tenant record (Owner)
- `POST /api/tenants/invite` - Generate invitation link (Owner)
- `GET /api/tenants` - Get owner's tenants (Owner)
- `GET /api/tenants/:id` - Get tenant details
- `GET /api/tenants/my-rental` - Get tenant's current rental (Tenant)
- `PUT /api/tenants/:id` - Update tenant (Owner)
- `PUT /api/tenants/:id/moveout` - Record move-out (Owner)

### Maintenance Routes
- `POST /api/maintenance` - Create maintenance request (Tenant)
- `GET /api/maintenance/owner` - Get owner's maintenance requests (Owner)
- `GET /api/maintenance/tenant` - Get tenant's maintenance requests (Tenant)
- `GET /api/maintenance/:id` - Get maintenance request by ID
- `PUT /api/maintenance/:id` - Update maintenance request (Owner)

### Rent Routes
- `POST /api/rent` - Generate rent invoice (Owner)
- `POST /api/rent/bulk-generate` - Bulk generate invoices (Owner)
- `GET /api/rent/owner` - Get owner's rent invoices (Owner)
- `GET /api/rent/tenant` - Get tenant's rent invoices (Tenant)
- `PUT /api/rent/:id` - Update rent invoice

## Default Users

When first running the application, you'll need to register users. Create at least one owner and one tenant account for testing.

## Environment Variables

### Backend (.env)
| Variable | Description | Default |
|----------|-------------|---------|
| NODE_ENV | Environment mode | development |
| PORT | Backend server port | 5000 |
| MONGO_URI | MongoDB connection string | mongodb://localhost:27017/property-management |
| JWT_SECRET | Secret key for JWT | (required) |
| CLIENT_BASE_URL | Frontend URL for CORS | http://localhost:3000 |

### Frontend (.env)
| Variable | Description | Default |
|----------|-------------|---------|
| REACT_APP_API_BASE_URL | Backend API URL | http://localhost:5000 |

## Development

- Backend runs on `http://localhost:5000`
- Frontend runs on `http://localhost:3000`
- The frontend proxies API requests to the backend

## Production Deployment

1. Build the frontend:
   ```bash
   cd frontend
   npm run build
   ```

2. Set environment variables for production
3. Deploy backend to a Node.js hosting service
4. Deploy frontend build to a static hosting service
5. Update CORS settings and API URLs accordingly

## License

This project is open source and available under the MIT License.

## Support

For issues, questions, or contributions, please create an issue in the repository.





