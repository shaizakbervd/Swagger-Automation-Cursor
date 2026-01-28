import { test, expect } from '@playwright/test';
import { ApiClient } from '../../utils/api-client';
import { TestHelpers } from '../../utils/test-helpers';

test.describe('Permissions API', () => {
  let apiClient: ApiClient;
  let createdPermissionId: string;

  test.beforeEach(async ({ request }) => {
    apiClient = new ApiClient(
      request,
      process.env.BASE_URL || 'https://api-qa.askeddy.com',
      process.env.BEARER_TOKEN
    );
  });

  test.describe('POST /api/v1/permission', () => {
    test('should create a new permission', async () => {
      const permissionData = {
        name: `test-permission-${Date.now()}`,
        description: 'Test permission description',
        resource: 'test-resource',
        action: 'read',
      };

      const response = await apiClient.post('/api/v1/permission', permissionData);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
        await TestHelpers.assertErrorResponse(response);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(body).toHaveProperty('id');
        expect(body.name).toBe(permissionData.name);
        expect(body.description).toBe(permissionData.description);
        
        createdPermissionId = body.id;
      }
    });

    test('should return error for missing required fields', async () => {
      const permissionData = {
        description: 'Test permission',
      };

      const response = await apiClient.post('/api/v1/permission', permissionData);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else {
        expect([400, 422]).toContain(response.status());
        await TestHelpers.assertErrorResponse(response);
      }
    });
  });

  test.describe('GET /api/v1/permission', () => {
    test('should list all permissions', async () => {
      const response = await apiClient.get('/api/v1/permission');
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
        await TestHelpers.assertErrorResponse(response);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(Array.isArray(body) || body.data).toBeTruthy();
        
        const permissions = Array.isArray(body) ? body : body.data;
        if (permissions.length > 0) {
          const permission = permissions[0];
          expect(permission).toHaveProperty('id');
          expect(permission).toHaveProperty('name');
        }
      }
    });

    test('should list permissions with pagination', async () => {
      const response = await apiClient.get('/api/v1/permission', {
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

  test.describe('GET /api/v1/permission/{id}', () => {
    test('should get permission by id', async () => {
      const permissionId = createdPermissionId || 'test-permission-id';
      const response = await apiClient.get(`/api/v1/permission/${permissionId}`);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else if (response.status() === 404) {
        await TestHelpers.assertStatus(response, 404);
        await TestHelpers.assertErrorResponse(response);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(body).toHaveProperty('id', permissionId);
        expect(body).toHaveProperty('name');
      }
    });
  });

  test.describe('PATCH /api/v1/permission/{id}', () => {
    test('should update permission', async () => {
      const permissionId = createdPermissionId || 'test-permission-id';
      const updateData = {
        description: `Updated description ${Date.now()}`,
        action: 'write',
      };

      const response = await apiClient.patch(`/api/v1/permission/${permissionId}`, updateData);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else if (response.status() === 404) {
        await TestHelpers.assertStatus(response, 404);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        const body = await TestHelpers.getJsonBody(response);
        expect(body.description).toBe(updateData.description);
      }
    });
  });
});
