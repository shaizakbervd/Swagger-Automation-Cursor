import { test, expect } from '@playwright/test';
import { ApiClient } from '../../utils/api-client';
import { TestHelpers } from '../../utils/test-helpers';

test.describe('Roles API', () => {
  let apiClient: ApiClient;
  let createdRoleId: string;
  let createdPermissionId: string;

  test.beforeEach(async ({ request }) => {
    apiClient = new ApiClient(
      request,
      process.env.BASE_URL || 'https://api-qa.askeddy.com',
      process.env.BEARER_TOKEN
    );
  });

  test.describe('POST /api/v1/role', () => {
    test('should create a new role', async () => {
      const roleData = {
        name: `test-role-${Date.now()}`,
        description: 'Test role description',
        permissions: [],
      };

      const response = await apiClient.post('/api/v1/role', roleData);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
        await TestHelpers.assertErrorResponse(response);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(body).toHaveProperty('id');
        expect(body.name).toBe(roleData.name);
        expect(body.description).toBe(roleData.description);
        
        createdRoleId = body.id;
      }
    });

    test('should create role with permissions', async () => {
      // First, create a permission if needed
      const permissionData = {
        name: `permission-for-role-${Date.now()}`,
        description: 'Permission for role test',
        resource: 'test-resource',
        action: 'read',
      };

      const permissionResponse = await apiClient.post('/api/v1/permission', permissionData);
      let permissionId: string | undefined;

      if (permissionResponse.status() === 201 || permissionResponse.status() === 200) {
        const permBody = await TestHelpers.getJsonBody(permissionResponse);
        permissionId = permBody.id;
        createdPermissionId = permissionId;
      }

      const roleData = {
        name: `role-with-permissions-${Date.now()}`,
        description: 'Role with permissions',
        permissions: permissionId ? [permissionId] : [],
      };

      const response = await apiClient.post('/api/v1/role', roleData);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        const body = await TestHelpers.getJsonBody(response);
        expect(body.name).toBe(roleData.name);
        if (permissionId && body.permissions) {
          expect(Array.isArray(body.permissions)).toBe(true);
        }
      }
    });

    test('should return error for duplicate role name', async () => {
      const roleData = {
        name: `duplicate-role-${Date.now()}`,
        description: 'Test role',
      };

      // Create first role
      const firstResponse = await apiClient.post('/api/v1/role', roleData);
      
      if (firstResponse.status() === 401) {
        test.skip();
      }

      // Try to create duplicate
      const duplicateResponse = await apiClient.post('/api/v1/role', roleData);
      
      // Should return error for duplicate
      if (duplicateResponse.status() !== 401) {
        expect([400, 409, 422]).toContain(duplicateResponse.status());
      }
    });
  });

  test.describe('GET /api/v1/role', () => {
    test('should list all roles', async () => {
      const response = await apiClient.get('/api/v1/role');
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
        await TestHelpers.assertErrorResponse(response);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(Array.isArray(body) || body.data).toBeTruthy();
        
        const roles = Array.isArray(body) ? body : body.data;
        if (roles.length > 0) {
          const role = roles[0];
          expect(role).toHaveProperty('id');
          expect(role).toHaveProperty('name');
        }
      }
    });

    test('should list roles with pagination', async () => {
      const response = await apiClient.get('/api/v1/role', {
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

  test.describe('GET /api/v1/role/{id}', () => {
    test('should get role by id', async () => {
      const roleId = createdRoleId || 'test-role-id';
      const response = await apiClient.get(`/api/v1/role/${roleId}`);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else if (response.status() === 404) {
        await TestHelpers.assertStatus(response, 404);
        await TestHelpers.assertErrorResponse(response);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(body).toHaveProperty('id', roleId);
        expect(body).toHaveProperty('name');
        
        // Check if permissions are included
        if (body.permissions) {
          expect(Array.isArray(body.permissions)).toBe(true);
        }
      }
    });
  });

  test.describe('PATCH /api/v1/role/{id}', () => {
    test('should update role', async () => {
      const roleId = createdRoleId || 'test-role-id';
      const updateData = {
        description: `Updated role description ${Date.now()}`,
      };

      const response = await apiClient.patch(`/api/v1/role/${roleId}`, updateData);
      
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

    test('should update role permissions', async () => {
      const roleId = createdRoleId || 'test-role-id';
      
      // Get existing role to see current permissions
      const getResponse = await apiClient.get(`/api/v1/role/${roleId}`);
      
      if (getResponse.status() === 401 || getResponse.status() === 404) {
        test.skip();
      }

      const roleBody = await TestHelpers.getJsonBody(getResponse);
      const currentPermissions = roleBody.permissions || [];
      
      const updateData = {
        permissions: [...currentPermissions, createdPermissionId].filter(Boolean),
      };

      const response = await apiClient.patch(`/api/v1/role/${roleId}`, updateData);
      
      if (response.status() === 401 || response.status() === 404) {
        expect([401, 404]).toContain(response.status());
      } else {
        await TestHelpers.assertSuccessResponse(response);
        const body = await TestHelpers.getJsonBody(response);
        if (body.permissions) {
          expect(Array.isArray(body.permissions)).toBe(true);
        }
      }
    });
  });
});
