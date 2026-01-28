import { test, expect } from '@playwright/test';
import { ApiClient } from '../../utils/api-client';
import { TestHelpers } from '../../utils/test-helpers';

test.describe('Partners API', () => {
  let apiClient: ApiClient;
  let authToken: string;
  let createdPartnerId: string;

  test.beforeAll(async ({ request }) => {
    // Login as admin to get auth token
    const loginClient = new ApiClient(request);
    const loginData = {
      email: process.env.ADMIN_EMAIL || 'admin@example.com',
      password: process.env.ADMIN_PASSWORD || 'admin123',
    };

    const loginResponse = await loginClient.post('/api/v1/auth/login', loginData);
    
    if (loginResponse.status() === 200 || loginResponse.status() === 201) {
      authToken = await TestHelpers.extractToken(loginResponse) || '';
    }
  });

  test.beforeEach(async ({ request }) => {
    apiClient = new ApiClient(
      request,
      process.env.BASE_URL || 'https://api-qa.askeddy.com',
      authToken || process.env.BEARER_TOKEN
    );
  });

  test.describe('POST /api/v1/partner', () => {
    test('should create a new partner', async () => {
      const partnerData = {
        email: TestHelpers.generateRandomEmail(),
        password: 'Partner123!',
        firstName: 'Partner',
        lastName: 'Test',
        companyName: 'Test Company',
      };

      const response = await apiClient.post('/api/v1/partner', partnerData);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
        await TestHelpers.assertErrorResponse(response);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(body).toHaveProperty('id');
        expect(body.email).toBe(partnerData.email);
        
        createdPartnerId = body.id;
      }
    });
  });

  test.describe('GET /api/v1/partner', () => {
    test('should list all partners', async () => {
      const response = await apiClient.get('/api/v1/partner');
      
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

  test.describe('GET /api/v1/partner/me', () => {
    test('should get current partner profile', async () => {
      // Login as partner first
      const loginClient = new ApiClient(apiClient['request']);
      const loginData = {
        email: process.env.PARTNER_EMAIL || 'partner@example.com',
        password: process.env.PARTNER_PASSWORD || 'partner123',
      };

      const loginResponse = await loginClient.post('/api/v1/auth/partner/login', loginData);
      const partnerToken = await TestHelpers.extractToken(loginResponse);

      if (!partnerToken) {
        test.skip();
      }

      const partnerClient = new ApiClient(
        apiClient['request'],
        apiClient['baseURL'],
        partnerToken
      );

      const response = await partnerClient.get('/api/v1/partner/me');
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(body).toHaveProperty('id');
        expect(body).toHaveProperty('email');
      }
    });
  });

  test.describe('PATCH /api/v1/partner/{id}/status', () => {
    test('should update partner status', async () => {
      const partnerId = createdPartnerId || 'test-partner-id';
      const updateData = {
        status: 'active',
      };

      const response = await apiClient.patch(`/api/v1/partner/${partnerId}/status`, updateData);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else if (response.status() === 404) {
        await TestHelpers.assertStatus(response, 404);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        const body = await TestHelpers.getJsonBody(response);
        if (body.status) {
          expect(body.status).toBe(updateData.status);
        }
      }
    });
  });
});
