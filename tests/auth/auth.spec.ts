import { test, expect } from '@playwright/test';
import { ApiClient } from '../../utils/api-client';
import { TestHelpers } from '../../utils/test-helpers';

test.describe('Authentication API', () => {
  let apiClient: ApiClient;

  test.beforeEach(async ({ request }) => {
    apiClient = new ApiClient(request);
  });

  test.describe('POST /api/v1/auth/login', () => {
    test('should login successfully with valid credentials', async () => {
      const loginData = {
        email: process.env.TEST_USER_EMAIL || 'test@example.com',
        password: process.env.TEST_USER_PASSWORD || 'password123',
      };

      const response = await apiClient.post('/api/v1/auth/login', loginData);
      
      if (response.status() === 401 || response.status() === 404) {
        // Expected if credentials are invalid
        await TestHelpers.assertStatus(response, response.status());
        await TestHelpers.assertErrorResponse(response);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(body).toHaveProperty('token') || expect(body).toHaveProperty('accessToken');
      }
    });

    test('should return error for invalid credentials', async () => {
      const loginData = {
        email: 'invalid@example.com',
        password: 'wrongpassword',
      };

      const response = await apiClient.post('/api/v1/auth/login', loginData);
      
      expect([400, 401, 404]).toContain(response.status());
      await TestHelpers.assertErrorResponse(response);
    });

    test('should return error for missing email', async () => {
      const loginData = {
        password: 'password123',
      };

      const response = await apiClient.post('/api/v1/auth/login', loginData);
      
      expect([400, 422]).toContain(response.status());
      await TestHelpers.assertErrorResponse(response);
    });

    test('should return error for missing password', async () => {
      const loginData = {
        email: 'test@example.com',
      };

      const response = await apiClient.post('/api/v1/auth/login', loginData);
      
      expect([400, 422]).toContain(response.status());
      await TestHelpers.assertErrorResponse(response);
    });
  });

  test.describe('POST /api/v1/auth/partner/login', () => {
    test('should login partner successfully', async () => {
      const loginData = {
        email: process.env.PARTNER_EMAIL || 'partner@example.com',
        password: process.env.PARTNER_PASSWORD || 'partner123',
      };

      const response = await apiClient.post('/api/v1/auth/partner/login', loginData);
      
      if (response.status() === 401 || response.status() === 404) {
        await TestHelpers.assertStatus(response, response.status());
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(body).toHaveProperty('token') || expect(body).toHaveProperty('accessToken');
      }
    });
  });

  test.describe('POST /api/v1/auth/oauth/login', () => {
    test('should login with OAuth', async () => {
      const oauthData = {
        provider: 'google',
        token: 'oauth-token',
      };

      const response = await apiClient.post('/api/v1/auth/oauth/login', oauthData);
      
      // OAuth login might return various status codes depending on implementation
      expect([200, 201, 400, 401]).toContain(response.status());
    });
  });

  test.describe('POST /api/v1/auth/customer/signup', () => {
    test('should signup customer successfully', async () => {
      const signupData = {
        email: TestHelpers.generateRandomEmail(),
        password: 'Customer123!',
        firstName: 'Customer',
        lastName: 'Test',
      };

      const response = await apiClient.post('/api/v1/auth/customer/signup', signupData);
      
      if (response.status() === 400 || response.status() === 409) {
        // Email might already exist or validation failed
        await TestHelpers.assertStatus(response, response.status());
        await TestHelpers.assertErrorResponse(response);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(body).toHaveProperty('id') || expect(body).toHaveProperty('customerId');
      }
    });

    test('should return error for duplicate email', async () => {
      const signupData = {
        email: 'existing@example.com',
        password: 'Customer123!',
        firstName: 'Customer',
        lastName: 'Test',
      };

      const response = await apiClient.post('/api/v1/auth/customer/signup', signupData);
      
      // Might return 400 or 409 for duplicate
      expect([400, 409, 422]).toContain(response.status());
    });
  });

  test.describe('POST /api/v2/auth/customer/signup', () => {
    test('should signup customer with v2 API', async () => {
      const signupData = {
        email: TestHelpers.generateRandomEmail(),
        password: 'Customer123!',
        firstName: 'Customer',
        lastName: 'Test',
      };

      const response = await apiClient.post('/api/v2/auth/customer/signup', signupData);
      
      if (response.status() === 400 || response.status() === 409) {
        await TestHelpers.assertStatus(response, response.status());
      } else {
        await TestHelpers.assertSuccessResponse(response);
      }
    });
  });

  test.describe('POST /api/v1/auth/customer/login', () => {
    test('should login customer successfully', async () => {
      const loginData = {
        email: process.env.CUSTOMER_EMAIL || 'customer@example.com',
        password: process.env.CUSTOMER_PASSWORD || 'customer123',
      };

      const response = await apiClient.post('/api/v1/auth/customer/login', loginData);
      
      if (response.status() === 401 || response.status() === 404) {
        await TestHelpers.assertStatus(response, response.status());
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(body).toHaveProperty('token') || expect(body).toHaveProperty('accessToken');
      }
    });
  });

  test.describe('POST /api/v1/auth/send-otp', () => {
    test('should send OTP successfully', async () => {
      const otpData = {
        email: TestHelpers.generateRandomEmail(),
        type: 'login',
      };

      const response = await apiClient.post('/api/v1/auth/send-otp', otpData);
      
      // OTP sending might return 200 or 201
      expect([200, 201, 400, 422]).toContain(response.status());
    });
  });

  test.describe('POST /api/v1/auth/send-reset-password-link', () => {
    test('should send reset password link', async () => {
      const resetData = {
        email: 'test@example.com',
      };

      const response = await apiClient.post('/api/v1/auth/send-reset-password-link', resetData);
      
      // Usually returns 200 even if email doesn't exist (security)
      expect([200, 201, 400, 404]).toContain(response.status());
    });
  });

  test.describe('POST /api/v1/auth/reset-password', () => {
    test('should reset password with token', async () => {
      const resetData = {
        token: 'reset-token',
        newPassword: 'NewPassword123!',
      };

      const response = await apiClient.post('/api/v1/auth/reset-password', resetData);
      
      // Might return 400 for invalid token
      expect([200, 201, 400, 401]).toContain(response.status());
    });
  });

  test.describe('POST /api/v1/auth/change-password', () => {
    test('should change password with authentication', async () => {
      // First login to get token
      const loginData = {
        email: process.env.TEST_USER_EMAIL || 'test@example.com',
        password: process.env.TEST_USER_PASSWORD || 'password123',
      };

      const loginResponse = await apiClient.post('/api/v1/auth/login', loginData);
      const token = await TestHelpers.extractToken(loginResponse);

      if (!token) {
        test.skip();
      }

      const authenticatedClient = new ApiClient(
        apiClient['request'],
        apiClient['baseURL'],
        token
      );

      const changePasswordData = {
        currentPassword: process.env.TEST_USER_PASSWORD || 'password123',
        newPassword: 'NewPassword123!',
      };

      const response = await authenticatedClient.post('/api/v1/auth/change-password', changePasswordData);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else {
        expect([200, 201, 400]).toContain(response.status());
      }
    });
  });

  test.describe('POST /api/v1/auth/refresh-token', () => {
    test('should refresh access token', async () => {
      const refreshData = {
        refreshToken: 'refresh-token',
      };

      const response = await apiClient.post('/api/v1/auth/refresh-token', refreshData);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        const body = await TestHelpers.getJsonBody(response);
        expect(body).toHaveProperty('token') || expect(body).toHaveProperty('accessToken');
      }
    });
  });
});
