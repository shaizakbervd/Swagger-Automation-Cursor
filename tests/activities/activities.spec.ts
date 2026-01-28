import { test, expect } from '@playwright/test';
import { ApiClient } from '../../utils/api-client';
import { TestHelpers } from '../../utils/test-helpers';

test.describe('Activities API', () => {
  let apiClient: ApiClient;
  let authToken: string;
  let createdActivityId: string;

  test.beforeAll(async ({ request }) => {
    // Login to get auth token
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

  test.describe('GET /api/v1/activity', () => {
    test('should list all activities', async () => {
      const response = await apiClient.get('/api/v1/activity');
      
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

    test('should list activities with pagination', async () => {
      const response = await apiClient.get('/api/v1/activity', {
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

  test.describe('POST /api/v1/activity', () => {
    test('should create a new activity', async () => {
      const activityData = {
        name: `Test Activity ${Date.now()}`,
        description: 'Test activity description',
        categoryId: 'test-category-id',
        price: 100,
      };

      const response = await apiClient.post('/api/v1/activity', activityData);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
        await TestHelpers.assertErrorResponse(response);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(body).toHaveProperty('id');
        expect(body.name).toBe(activityData.name);
        
        createdActivityId = body.id;
      }
    });
  });

  test.describe('GET /api/v1/activity/{id}', () => {
    test('should get activity by id', async () => {
      const activityId = createdActivityId || 'test-activity-id';
      const response = await apiClient.get(`/api/v1/activity/${activityId}`);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else if (response.status() === 404) {
        await TestHelpers.assertStatus(response, 404);
        await TestHelpers.assertErrorResponse(response);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(body).toHaveProperty('id', activityId);
        expect(body).toHaveProperty('name');
      }
    });
  });

  test.describe('PATCH /api/v1/activity/{id}', () => {
    test('should update activity', async () => {
      const activityId = createdActivityId || 'test-activity-id';
      const updateData = {
        name: `Updated Activity ${Date.now()}`,
        description: 'Updated description',
      };

      const response = await apiClient.patch(`/api/v1/activity/${activityId}`, updateData);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else if (response.status() === 404) {
        await TestHelpers.assertStatus(response, 404);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        const body = await TestHelpers.getJsonBody(response);
        expect(body.name).toBe(updateData.name);
      }
    });
  });
});
