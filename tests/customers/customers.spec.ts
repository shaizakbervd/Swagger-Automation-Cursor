import { test, expect } from '@playwright/test';
import { ApiClient } from '../../utils/api-client';
import { TestHelpers } from '../../utils/test-helpers';

test.describe('Customers API', () => {
  let apiClient: ApiClient;
  let authToken: string;
  let customerId: string;

  test.beforeAll(async ({ request }) => {
    // Login as customer to get auth token
    const loginClient = new ApiClient(request);
    const loginData = {
      email: process.env.CUSTOMER_EMAIL || 'customer@example.com',
      password: process.env.CUSTOMER_PASSWORD || 'customer123',
    };

    const loginResponse = await loginClient.post('/api/v1/auth/customer/login', loginData);
    
    if (loginResponse.status() === 200 || loginResponse.status() === 201) {
      authToken = await TestHelpers.extractToken(loginResponse) || '';
      const body = await TestHelpers.getJsonBody(loginResponse);
      customerId = body.customerId || body.id || '';
    }
  });

  test.beforeEach(async ({ request }) => {
    apiClient = new ApiClient(
      request,
      process.env.BASE_URL || 'https://api-qa.askeddy.com',
      authToken || process.env.BEARER_TOKEN
    );
  });

  test.describe('GET /api/v1/customer', () => {
    test('should list all customers', async () => {
      const response = await apiClient.get('/api/v1/customer');
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
        await TestHelpers.assertErrorResponse(response);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(Array.isArray(body) || body.data).toBeTruthy();
      }
    });
  });

  test.describe('GET /api/v1/customer/me', () => {
    test('should get current customer profile', async () => {
      const response = await apiClient.get('/api/v1/customer/me');
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
        await TestHelpers.assertErrorResponse(response);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(body).toHaveProperty('id');
        expect(body).toHaveProperty('email');
      }
    });
  });

  test.describe('PATCH /api/v1/customer/me', () => {
    test('should update current customer profile', async () => {
      const updateData = {
        firstName: 'Updated',
        lastName: 'Customer',
      };

      const response = await apiClient.patch('/api/v1/customer/me', updateData);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        const body = await TestHelpers.getJsonBody(response);
        expect(body.firstName).toBe(updateData.firstName);
        expect(body.lastName).toBe(updateData.lastName);
      }
    });
  });

  test.describe('GET /api/v1/customer/{id}', () => {
    test('should get customer by id', async () => {
      const id = customerId || 'test-customer-id';
      const response = await apiClient.get(`/api/v1/customer/${id}`);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else if (response.status() === 404) {
        await TestHelpers.assertStatus(response, 404);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(body).toHaveProperty('id', id);
      }
    });
  });

  test.describe('GET /api/v1/customer/{id}/wishlist', () => {
    test('should get customer wishlist', async () => {
      const id = customerId || 'test-customer-id';
      const response = await apiClient.get(`/api/v1/customer/${id}/wishlist`);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else if (response.status() === 404) {
        await TestHelpers.assertStatus(response, 404);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(Array.isArray(body) || body.data || body.wishlist).toBeTruthy();
      }
    });
  });

  test.describe('POST /api/v1/customer/{id}/wishlist', () => {
    test('should add item to wishlist', async () => {
      const id = customerId || 'test-customer-id';
      const wishlistData = {
        activityId: 'test-activity-id',
      };

      const response = await apiClient.post(`/api/v1/customer/${id}/wishlist`, wishlistData);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else if (response.status() === 404) {
        await TestHelpers.assertStatus(response, 404);
      } else {
        await TestHelpers.assertSuccessResponse(response);
      }
    });
  });

  test.describe('DELETE /api/v1/customer/{id}/wishlist', () => {
    test('should remove item from wishlist', async () => {
      const id = customerId || 'test-customer-id';
      const response = await apiClient.delete(`/api/v1/customer/${id}/wishlist`);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else if (response.status() === 404) {
        await TestHelpers.assertStatus(response, 404);
      } else {
        expect([200, 204]).toContain(response.status());
      }
    });
  });
});
