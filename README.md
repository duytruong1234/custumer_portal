# Customer Portal

A comprehensive customer portal built with Node.js, Express, MySQL, and EJS.

## 🎯 Features

### Authentication
- User registration with validation
- Secure login with bcrypt password hashing
- Session-based authentication
- Role-based access control (CUSTOMER/ADMIN)

### Admin Panel
- **Dashboard with Statistics**
  - Total customers count
  - Total orders count
  - Total revenue
  - Orders by status breakdown
  
- **Customer Management (CRUD)**
  - View all customers with search (email, name, phone)
  - Add new customers
  - Edit customer information (name, email, phone, address, city)
  - Change customer role (CUSTOMER/ADMIN)
  - Delete customers
  
- **Order Management (CRUD)**
  - View all orders with advanced filters:
    - Filter by customer
    - Filter by status (PENDING, PROCESSING, SHIPPED, DELIVERED, CANCELLED)
    - Filter by date range
  - Add new orders
  - Edit order details
  - Update order status
  - Delete orders
  - View order details with product list
  - Add products to orders

### Customer Portal
- Personal dashboard with recent orders
- View all orders
- View order details with status timeline
- Update profile information
- Change password

## Prerequisites

- Node.js >= 18
- MySQL Server

## Installation

1. Clone or download the project files.

2. Navigate to the project directory:
   ```bash
   cd customer-portal
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Set up the database:
   - Create a MySQL database
   - Run the initial schema:
     ```bash
     mysql -u root -p customer_portal_db < sql/schema.sql
     ```
   - Run the migration for new features:
     ```bash
     mysql -u root -p customer_portal_db < sql/migration_update.sql
     ```

5. Configure environment variables:
   - Copy `.env.example` to `.env`
   - Update the database credentials in `.env` if necessary
   - Generate a secure random string for `SESSION_SECRET`

## Running the Application

### Development mode (with nodemon):
```bash
npm run dev
```

### Production mode:
```bash
npm start
```

The application will be available at `http://localhost:3000`

## Demo Accounts

### Admin Account
- Email: admin@portal.com
- Password: admin123

### Customer Account
- Email: test@demo.com
- Password: 123456

## Features Overview
## Features Overview

### Use Case 1: Admin manages the system
1. Login with admin account
2. View dashboard with statistics
3. Manage customers:
   - Search customers by name, email, or phone
   - Add/edit/delete customer information
   - Assign roles (CUSTOMER/ADMIN)
4. Manage orders:
   - Filter orders by customer, status, or date
   - Create new orders
   - Update order status through workflow
   - View order details and add products
   
### Use Case 2: Customer uses the system
1. Register a new account
2. Login to the portal
3. View dashboard with recent orders
4. Access "My Orders" to see purchase history
5. View order details (date, total, status, products)
6. Update profile information
7. Change password

## API Endpoints

### Authentication
- `GET /auth/register` - Registration page
- `POST /auth/register` - Process registration
- `GET /auth/login` - Login page
- `POST /auth/login` - Process login
- `GET /auth/logout` - Logout

### Customer Portal (Protected)
- `GET /portal/dashboard` - Customer dashboard
- `GET /portal/profile` - Profile page
- `POST /portal/profile` - Update profile
- `POST /portal/change-password` - Change password
- `GET /portal/orders` - List all orders
- `GET /portal/orders/:id` - Order details

### Admin Panel (Admin Only)
- `GET /admin/dashboard` - Admin dashboard with stats
- `POST /admin/customers` - Create customer
- `PUT /admin/customers/:id` - Update customer
- `POST /admin/customers/:id/role` - Change role
- `DELETE /admin/customers/:id` - Delete customer
- `GET /admin/orders` - Orders management
- `POST /admin/orders` - Create order
- `PUT /admin/orders/:id` - Update order
- `PATCH /admin/orders/:id/status` - Update status
- `DELETE /admin/orders/:id` - Delete order
- `GET /admin/orders/:id` - Order details
- `POST /admin/orders/:order_id/items` - Add product to order

## Database Schema

### Tables
- **customers** - User accounts with role-based access
- **orders** - Customer orders with status tracking
- **order_items** - Products in each order

### Order Status Workflow
```
PENDING → PROCESSING → SHIPPED → DELIVERED
    ↓
CANCELLED
```

## Project Structure

```
customer-portal/
├── server.js              # Main application entry point
├── package.json           # Dependencies and scripts
├── config/
│   └── db.js             # Database configuration
├── middleware/
│   ├── requireAuth.js    # Authentication middleware
│   └── requireAdmin.js   # Admin role middleware
├── models/
│   ├── customerModel.js  # Customer data operations
│   └── orderModel.js     # Order data operations
├── controllers/
│   ├── authController.js # Authentication logic
│   ├── portalController.js # Customer portal logic
│   └── adminController.js # Admin panel logic
├── routes/
│   ├── auth.js           # Authentication routes
│   ├── portal.js         # Customer portal routes
│   └── admin.js          # Admin panel routes
├── views/
│   ├── partials/         # Reusable view components
│   ├── login.ejs         # Login page
│   ├── register.ejs      # Registration page
│   ├── dashboard.ejs     # Customer dashboard
│   ├── my_orders.ejs     # Customer orders list
│   ├── order_detail.ejs  # Order details (customer)
│   └── admin/
│       ├── dashboard.ejs      # Admin dashboard
│       ├── orders.ejs         # Orders management
│       └── order_detail.ejs   # Order details (admin)
├── public/
│   ├── css/
│   │   └── style.css     # Custom styles
│   └── js/
│       └── main.js       # Client-side JavaScript
└── sql/
    ├── schema.sql        # Initial database schema
    └── migration_update.sql # Schema updates
```

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MySQL
- **Template Engine**: EJS
- **Authentication**: bcryptjs, express-session
- **UI Framework**: Bootstrap 5
- **HTTP Client**: jQuery (AJAX)

## Security Features

- Password hashing with bcrypt (10 salt rounds)
- Session-based authentication
- Role-based access control (RBAC)
- SQL injection prevention (prepared statements)
- XSS protection with Helmet
- CSRF protection considerations

## Documentation

- [Installation Guide](INSTALLATION_GUIDE.md) - Detailed setup instructions
- [Changelog](CHANGELOG.md) - Version history and updates

## Development

### Adding New Features
1. Create/update model in `models/`
2. Add controller methods in `controllers/`
3. Define routes in `routes/`
4. Create views in `views/`
5. Update database schema if needed

### Testing
- Test all CRUD operations
- Verify role-based access
- Check form validations
- Test filter and search features

## Troubleshooting

### Database Connection Error
- Ensure MySQL is running
- Check credentials in config/db.js or .env
- Verify database exists

### Session Issues
- Clear browser cookies
- Check SESSION_SECRET in .env
- Restart server

### Missing Data
- Run migration scripts
- Check database tables exist
- Verify seed data loaded

## Future Enhancements

- Email notifications
- Export to CSV/Excel
- Pagination for large datasets
- Advanced analytics and charts
- Product catalog management
- Image upload functionality
- Real-time order tracking
- Customer reviews and ratings
- Multi-language support
- Mobile app integration

## License

ISC

## Keywords

customer, portal, express, mysql, crm, order-management, nodejs, bootstrap

---

**Version**: 2.0.0  
**Last Updated**: October 29, 2025
- `GET /auth/login` - Show login form
- `POST /auth/login` - Process login
- `GET /auth/logout` - Logout

### Portal (Protected)
- `GET /portal/dashboard` - Customer dashboard

### API (Protected)
- `POST /api/profile/update` - Update customer profile (AJAX)