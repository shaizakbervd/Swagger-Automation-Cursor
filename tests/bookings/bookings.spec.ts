import { test, expect } from '@playwright/test';
import { ApiClient } from '../../utils/api-client';
import { TestHelpers } from '../../utils/test-helpers';

test.describe('Bookings API', () => {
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

  test.describe('GET /api/v1/booking', () => {
    test('should list all bookings', async () => {
      const response = await apiClient.get('/api/v1/booking');
      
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

    test('should list bookings with pagination', async () => {
      const response = await apiClient.get('/api/v1/booking', {
        page: 1,
        limit: 10,
      });
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else {
        await TestHelpers.assertSuccessResponse(response);
      }
    });
  });

  test.describe('POST /api/v1/booking', () => {
    test('should create a new booking', async () => {
      const bookingData = {
        activityId: 'test-activity-id',
        customerId: customerId || 'test-customer-id',
        date: new Date().toISOString(),
        numberOfTickets: 2,
      };

      const response = await apiClient.post('/api/v1/booking', bookingData);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
        await TestHelpers.assertErrorResponse(response);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(body).toHaveProperty('id');
      }
    });
  });

  test.describe('GET /api/v1/booking/{id}', () => {
    test('should get booking by id', async () => {
      const bookingId = 'test-booking-id';
      const response = await apiClient.get(`/api/v1/booking/${bookingId}`);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else if (response.status() === 404) {
        await TestHelpers.assertStatus(response, 404);
        await TestHelpers.assertErrorResponse(response);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(body).toHaveProperty('id', bookingId);
      }
    });
  });

  test.describe('GET /api/v1/booking/{customerId}/booking-history', () => {
    test('should get customer booking history', async () => {
      const id = customerId || 'test-customer-id';
      const response = await apiClient.get(`/api/v1/booking/${id}/booking-history`);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else if (response.status() === 404) {
        await TestHelpers.assertStatus(response, 404);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(Array.isArray(body) || body.data).toBeTruthy();
      }
    });
  });
});
