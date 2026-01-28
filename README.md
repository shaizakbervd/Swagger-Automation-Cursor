# Ask Eddy API Playwright Tests

This project contains comprehensive Playwright API tests for the Ask Eddy API, with a focus on **user roles and permissions management**. The tests cover all major endpoints including authentication, user management, role-based access control, and business operations.

## Project Structure

```
playwright-tests/
├── tests/
│   ├── auth/
│   │   └── auth.spec.ts              # Authentication endpoints
│   ├── permissions/
│   │   └── permissions.spec.ts        # Permission CRUD operations
│   ├── roles/
│   │   └── roles.spec.ts              # Role CRUD operations
│   ├── users/
│   │   └── users.spec.ts              # User management with roles
│   ├── system-users/
│   │   └── system-users.spec.ts       # System user management with permissions
│   ├── customers/
│   │   └── customers.spec.ts         # Customer endpoints
│   ├── activities/
│   │   └── activities.spec.ts        # Activity management
│   ├── bookings/
│   │   └── bookings.spec.ts          # Booking operations
│   └── partners/
│       └── partners.spec.ts          # Partner management
├── utils/
│   ├── api-client.ts                 # API client utility
│   └── test-helpers.ts               # Test helper functions
├── package.json
├── playwright.config.ts
├── tsconfig.json
└── README.md
```

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn

## Installation

1. Navigate to the `playwright-tests` directory:
   ```bash
   cd playwright-tests
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Install Playwright browsers:
   ```bash
   npx playwright install
   ```

4. Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```

5. Configure environment variables in `.env`:
   ```env
   BASE_URL=https://api-qa.askeddy.com
   BEARER_TOKEN=your-bearer-token-here
   
   # Test user credentials
   TEST_USER_EMAIL=test@example.com
   TEST_USER_PASSWORD=password123
   
   # Admin credentials (for role/permission tests)
   ADMIN_EMAIL=admin@example.com
   ADMIN_PASSWORD=admin123
   
   # Partner credentials
   PARTNER_EMAIL=partner@example.com
   PARTNER_PASSWORD=partner123
   
   # Customer credentials
   CUSTOMER_EMAIL=customer@example.com
   CUSTOMER_PASSWORD=customer123
   ```

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests with UI mode
```bash
npm run test:ui
```

### Run tests in headed mode
```bash
npm run test:headed
```

### Run tests in debug mode
```bash
npm run test:debug
```

### Run specific test suites
```bash
# Authentication endpoints
npm run test:auth

# Permissions management
npm run test:permissions

# Roles management
npm run test:roles

# User management (with roles)
npm run test:users

# System users (with permissions)
npm run test:system-users

# Customer endpoints
npm run test:customers

# Activities
npm run test:activities

# Bookings
npm run test:bookings

# Partners
npm run test:partners
```

### View test report
```bash
npm run report
```

## Test Coverage

### 🔐 Authentication Endpoints
- ✅ User login
- ✅ Partner login
- ✅ OAuth login
- ✅ Customer signup (v1 and v2)
- ✅ Customer login
- ✅ Send OTP
- ✅ Send reset password link
- ✅ Reset password
- ✅ Change password
- ✅ Refresh token

### 👥 Permissions Management
- ✅ Create permission
- ✅ List permissions
- ✅ Get permission by ID
- ✅ Update permission
- ✅ Error handling for missing fields

### 🎭 Roles Management
- ✅ Create role
- ✅ Create role with permissions
- ✅ List roles
- ✅ Get role by ID
- ✅ Update role
- ✅ Update role permissions
- ✅ Duplicate role name handling

### 👤 User Management (with Roles)
- ✅ Create user
- ✅ Create user with role
- ✅ List users
- ✅ Get user by ID
- ✅ Get current user profile
- ✅ Update user profile
- ✅ Update user roles
- ✅ Get user permissions

### 🔧 System Users (with Permissions)
- ✅ Create system user
- ✅ Create system user with role
- ✅ List system users
- ✅ Get system user by ID
- ✅ Get current system user profile
- ✅ Update system user profile
- ✅ Update system user roles
- ✅ Get system user permissions
- ✅ Update system user status
- ✅ Reset system user password

### 🛍️ Customer Endpoints
- ✅ List customers
- ✅ Get customer by ID
- ✅ Get current customer profile
- ✅ Update customer profile
- ✅ Get customer wishlist
- ✅ Add to wishlist
- ✅ Remove from wishlist

### 🎯 Activities
- ✅ List activities
- ✅ Create activity
- ✅ Get activity by ID
- ✅ Update activity
- ✅ Pagination support

### 📅 Bookings
- ✅ List bookings
- ✅ Create booking
- ✅ Get booking by ID
- ✅ Get customer booking history
- ✅ Pagination support

### 🤝 Partners
- ✅ Create partner
- ✅ List partners
- ✅ Get partner by ID
- ✅ Get current partner profile
- ✅ Update partner status

## User Roles and Permissions Testing

This test suite has **extensive coverage** for role-based access control:

### Role Management Flow
1. **Create Permissions** → Define what actions can be performed
2. **Create Roles** → Group permissions together
3. **Assign Roles to Users** → Grant users specific roles
4. **Verify Permissions** → Check that users have correct permissions

### Test Scenarios Covered
- ✅ Creating users with specific roles
- ✅ Updating user roles dynamically
- ✅ Verifying user permissions based on roles
- ✅ System user permission management
- ✅ Role-permission associations
- ✅ Permission inheritance through roles

### Example Test Flow
```typescript
// 1. Create a permission
POST /api/v1/permission
{ name: "read-activities", resource: "activities", action: "read" }

// 2. Create a role with that permission
POST /api/v1/role
{ name: "activity-viewer", permissions: [permissionId] }

// 3. Create a user with that role
POST /api/v1/user
{ email: "user@example.com", roles: [roleId] }

// 4. Verify user has the permission
GET /api/v1/user/permissions
// Should include "read-activities" permission
```

## Authentication

Most endpoints require authentication. The tests handle authentication in two ways:

1. **Bearer Token**: Set `BEARER_TOKEN` in `.env` file
2. **Login Flow**: Tests can automatically login using credentials from `.env`

The `ApiClient` utility automatically includes the Bearer token in request headers when available.

## Test Utilities

### ApiClient
A utility class for making API requests with automatic authentication:
- Supports GET, POST, PATCH, DELETE methods
- Automatic Bearer token injection
- Query parameter handling
- Base URL configuration

### TestHelpers
Helper functions for common test operations:
- `assertSuccessResponse()` - Assert 2xx status codes
- `assertStatus()` - Assert specific status code
- `assertJsonResponse()` - Assert JSON content type
- `assertResponseFields()` - Assert response contains fields
- `assertErrorResponse()` - Assert error response structure
- `extractToken()` - Extract token from login response
- `generateRandomEmail()` - Generate test email addresses
- `generateRandomString()` - Generate random strings

## Configuration

### Playwright Configuration
The `playwright.config.ts` file contains:
- Test directory: `./tests`
- Base URL: Configurable via `BASE_URL` environment variable (default: `https://api-qa.askeddy.com`)
- Retry strategy: 2 retries on CI, 0 locally
- Reporters: HTML, list, and JSON
- Timeout settings: 60 seconds per test, 30 seconds per action

### TypeScript Configuration
The `tsconfig.json` file is configured for:
- ES2020 target
- Strict type checking
- CommonJS modules
- Node module resolution

## Notes

1. **Authentication Required**: Most endpoints require authentication. Tests will gracefully handle 401 responses if authentication is not configured.

2. **Test Data**: Tests use dynamic test data (timestamps, random strings) to avoid conflicts. Some tests may require existing resources to pass.

3. **Error Handling**: Tests include both positive and negative test cases, including error scenarios.

4. **Role-Based Testing**: The suite includes comprehensive tests for role and permission management, which is a key feature of the Ask Eddy API.

5. **Environment-Specific**: Tests are configured for the QA environment (`api-qa.askeddy.com`). Update `BASE_URL` for other environments.

## CI/CD Integration

The tests are configured to work in CI environments:
- Automatic retry on failure (2 retries in CI)
- JSON reporter for test results
- Environment variable support
- Parallel execution support

## Troubleshooting

### Tests failing with 401 Unauthorized
- Ensure you have valid credentials in your `.env` file
- Some endpoints require specific user roles (admin, partner, etc.)
- Check that `BEARER_TOKEN` is set correctly

### Tests timing out
- Increase timeout in `playwright.config.ts` if needed
- Check network connectivity to `https://api-qa.askeddy.com`

### TypeScript errors
- Run `npm install` to ensure all dependencies are installed
- Check that Node.js version is 18 or higher

### Role/Permission tests failing
- Ensure you have admin credentials configured
- Some tests create resources that may need cleanup
- Check that the API supports the role/permission operations

## License

MIT

## References

- [Ask Eddy API Documentation](https://api-qa.askeddy.com/docs)
- [Playwright Documentation](https://playwright.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/)
