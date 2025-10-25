# Property Management Backend

Backend API for the Property Management System built with Node.js, Express, and MongoDB.

## Features

- RESTful API architecture
- JWT-based authentication and authorization
- Role-based access control (Owner/Tenant)
- MongoDB database with Mongoose ODM
- Secure password hashing with bcrypt
- CORS enabled for frontend communication
- Error handling middleware

## Installation

```bash
npm install
```

## Environment Variables

Create a `.env` file in the backend directory with the following variables:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/property-management
JWT_SECRET=your_jwt_secret_key_change_this_in_production
CLIENT_BASE_URL=http://localhost:3000
```

### Environment Variable Descriptions

- **NODE_ENV**: Environment mode (development/production)
- **PORT**: Port number for the server
- **MONGO_URI**: MongoDB connection string
- **JWT_SECRET**: Secret key for JWT token generation (use a strong random string in production)
- **CLIENT_BASE_URL**: Frontend URL for generating invitation links

## Running the Server

### Development Mode (with auto-restart)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:5000` (or the port specified in .env)

## API Documentation

### Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <token>
```

### User Endpoints

#### Register User
```http
POST /api/users
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+1234567890",
  "role": "owner", // or "tenant"
  "idProof": "Aadhar", // or "PAN", "Passport", "Driving License"
  "idProofNumber": "1234-5678-9012"
}
```

#### Login User
```http
POST /api/users/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get User Profile (Protected)
```http
GET /api/users/profile
Authorization: Bearer <token>
```

#### Update User Profile (Protected)
```http
PUT /api/users/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Updated",
  "email": "john.updated@example.com",
  "phone": "+1234567891",
  "password": "newpassword123" // optional
}
```

### Property Endpoints (Owner Only)

#### Create Property
```http
POST /api/properties
Authorization: Bearer <owner_token>
Content-Type: application/json

{
  "address": {
    "street": "123 Main St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "zipCode": "400001",
    "country": "India"
  },
  "photos": [],
  "rent": 25000,
  "size": 1200,
  "unit": "sqft",
  "type": "apartment", // apartment, house, condo, commercial, land
  "description": "Beautiful 2BHK apartment",
  "amenities": ["Parking", "Gym", "Pool"]
}
```

#### Get All Owner's Properties
```http
GET /api/properties
Authorization: Bearer <owner_token>
```

#### Get Property by ID
```http
GET /api/properties/:id
Authorization: Bearer <token>
```

#### Update Property
```http
PUT /api/properties/:id
Authorization: Bearer <owner_token>
Content-Type: application/json

{
  "status": "occupied", // available, occupied, maintenance
  "rent": 26000,
  // other fields to update
}
```

#### Delete Property
```http
DELETE /api/properties/:id
Authorization: Bearer <owner_token>
```

### Tenant Endpoints

#### Create Tenant Record (Owner Only)
```http
POST /api/tenants
Authorization: Bearer <owner_token>
Content-Type: application/json

{
  "userEmail": "tenant@example.com",
  "propertyId": "property_id_here",
  "moveInDate": "2024-01-01",
  "depositAmount": 50000,
  "numberOfOccupants": 2,
  "leaseAgreement": "url_to_document" // optional
}
```

#### Get All Owner's Tenants
```http
GET /api/tenants
Authorization: Bearer <owner_token>
```

#### Get Tenant's Current Rental (Tenant Only)
```http
GET /api/tenants/my-rental
Authorization: Bearer <tenant_token>
```

#### Update Tenant
```http
PUT /api/tenants/:id
Authorization: Bearer <owner_token>
Content-Type: application/json

{
  "active": false,
  "moveOutDate": "2024-12-31"
}
```

### Maintenance Endpoints

#### Create Maintenance Request (Tenant Only)
```http
POST /api/maintenance
Authorization: Bearer <tenant_token>
Content-Type: application/json

{
  "propertyId": "property_id_here",
  "title": "Leaking faucet",
  "description": "Kitchen sink faucet is leaking",
  "category": "plumbing", // plumbing, electrical, appliance, structural, hvac, other
  "priority": "medium" // low, medium, high, emergency
}
```

#### Get Owner's Maintenance Requests
```http
GET /api/maintenance/owner
Authorization: Bearer <owner_token>
```

#### Get Tenant's Maintenance Requests
```http
GET /api/maintenance/tenant
Authorization: Bearer <tenant_token>
```

#### Update Maintenance Request (Owner Only)
```http
PUT /api/maintenance/:id
Authorization: Bearer <owner_token>
Content-Type: application/json

{
  "status": "in_progress", // open, in_progress, closed
  "assignedTo": {
    "name": "Plumber Name",
    "contact": "+1234567890"
  },
  "cost": {
    "amount": 500,
    "paidBy": "owner", // owner or tenant
    "receiptUrl": "url_to_receipt"
  }
}
```

### Rent Invoice Endpoints

#### Generate Rent Invoice (Owner Only)
```http
POST /api/rent
Authorization: Bearer <owner_token>
Content-Type: application/json

{
  "tenantId": "tenant_id_here",
  "amount": 25000, // optional, defaults to property rent
  "dueDate": "2024-02-01", // optional
  "notes": "Monthly rent for February"
}
```

#### Bulk Generate Invoices (Owner Only)
```http
POST /api/rent/bulk-generate
Authorization: Bearer <owner_token>
Content-Type: application/json

{
  "dueDate": "2024-02-01",
  "notes": "Monthly rent"
}
```

#### Get Owner's Rent Invoices
```http
GET /api/rent/owner
Authorization: Bearer <owner_token>
```

#### Get Tenant's Rent Invoices
```http
GET /api/rent/tenant
Authorization: Bearer <tenant_token>
```

#### Update Rent Invoice
```http
PUT /api/rent/:id
Authorization: Bearer <token>
Content-Type: application/json

// Owner can update:
{
  "status": "paid", // paid, unpaid, late
  "paymentDate": "2024-02-01",
  "lateFee": 500,
  "notes": "Payment received"
}

// Tenant can update (auto-marks as paid):
{
  "paymentMethod": "online",
  "proofOfPayment": "transaction_id_12345"
}
```

## Database Models

### User
- name, email, password (hashed), phone, role (owner/tenant)
- idProof, idProofNumber
- createdAt

### Property
- owner (ref: User)
- address (street, city, state, zipCode, country)
- photos (array of URLs)
- rent, size, unit (sqft/sqm)
- type (apartment, house, condo, commercial, land)
- status (available, occupied, maintenance)
- description, amenities (array)
- createdAt

### Tenant
- user (ref: User)
- property (ref: Property)
- moveInDate, moveOutDate
- leaseAgreement (document URL)
- depositAmount, numberOfOccupants
- paymentHistory (array)
- active (boolean)
- createdAt

### Maintenance
- property (ref: Property)
- tenant (ref: User)
- title, description
- category, priority
- status (open, in_progress, closed)
- assignedTo (name, contact)
- cost (amount, paidBy, receiptUrl)
- createdAt, updatedAt

### RentInvoice
- property (ref: Property)
- tenant (ref: Tenant)
- amount, dueDate
- status (paid, unpaid, late)
- paymentDate, paymentMethod
- proofOfPayment
- lateFee, notes
- createdAt

## Error Handling

The API returns appropriate HTTP status codes and error messages:
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Server Error

Error response format:
```json
{
  "message": "Error message here"
}
```

## Security

- Passwords are hashed using bcrypt before storage
- JWT tokens expire in 30 days
- Protected routes require valid JWT token
- Role-based middleware ensures proper authorization
- Input validation on all endpoints

## Dependencies

- **express**: Web framework
- **mongoose**: MongoDB ODM
- **bcryptjs**: Password hashing
- **jsonwebtoken**: JWT authentication
- **dotenv**: Environment variable management
- **cors**: Cross-origin resource sharing

## Development Dependencies

- **nodemon**: Auto-restart server on file changes

## License

MIT





