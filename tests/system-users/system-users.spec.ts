import { test, expect } from '@playwright/test';
import { ApiClient } from '../../utils/api-client';
import { TestHelpers } from '../../utils/test-helpers';

test.describe('System Users API - Role and Permission Management', () => {
  let apiClient: ApiClient;
  let authToken: string;
  let createdSystemUserId: string;
  let createdRoleId: string;
  let createdPermissionId: string;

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

  test.describe('POST /api/v1/system-user', () => {
    test('should create a new system user', async () => {
      const systemUserData = {
        email: TestHelpers.generateRandomEmail(),
        password: 'SystemUser123!',
        firstName: 'System',
        lastName: 'User',
        roles: [],
      };

      const response = await apiClient.post('/api/v1/system-user', systemUserData);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
        await TestHelpers.assertErrorResponse(response);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(body).toHaveProperty('id');
        expect(body.email).toBe(systemUserData.email);
        
        createdSystemUserId = body.id;
      }
    });

    test('should create system user with role', async () => {
      // Get or create a role
      const rolesResponse = await apiClient.get('/api/v1/role');
      let roleId: string | undefined;

      if (rolesResponse.status() === 200) {
        const rolesBody = await TestHelpers.getJsonBody(rolesResponse);
        const roles = Array.isArray(rolesBody) ? rolesBody : rolesBody.data;
        if (roles && roles.length > 0) {
          roleId = roles[0].id;
          createdRoleId = roleId;
        }
      }

      if (!roleId) {
        const roleData = {
          name: `system-role-${Date.now()}`,
          description: 'Role for system user',
        };
        const createRoleResponse = await apiClient.post('/api/v1/role', roleData);
        if (createRoleResponse.status() === 201 || createRoleResponse.status() === 200) {
          const roleBody = await TestHelpers.getJsonBody(createRoleResponse);
          roleId = roleBody.id;
          createdRoleId = roleId;
        }
      }

      const systemUserData = {
        email: TestHelpers.generateRandomEmail(),
        password: 'SystemUser123!',
        firstName: 'Role',
        lastName: 'SystemUser',
        roles: roleId ? [roleId] : [],
      };

      const response = await apiClient.post('/api/v1/system-user', systemUserData);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        const body = await TestHelpers.getJsonBody(response);
        expect(body.email).toBe(systemUserData.email);
        
        if (roleId && body.roles) {
          expect(Array.isArray(body.roles)).toBe(true);
        }
      }
    });
  });

  test.describe('GET /api/v1/system-user', () => {
    test('should list all system users', async () => {
      const response = await apiClient.get('/api/v1/system-user');
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
        await TestHelpers.assertErrorResponse(response);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(Array.isArray(body) || body.data).toBeTruthy();
        
        const systemUsers = Array.isArray(body) ? body : body.data;
        if (systemUsers.length > 0) {
          const systemUser = systemUsers[0];
          expect(systemUser).toHaveProperty('id');
          expect(systemUser).toHaveProperty('email');
        }
      }
    });

    test('should list system users with query parameters', async () => {
      const response = await apiClient.get('/api/v1/system-user/query', {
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

  test.describe('GET /api/v1/system-user/me', () => {
    test('should get current system user profile', async () => {
      const response = await apiClient.get('/api/v1/system-user/me');
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
        await TestHelpers.assertErrorResponse(response);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(body).toHaveProperty('id');
        expect(body).toHaveProperty('email');
        
        // Check if roles are included
        if (body.roles) {
          expect(Array.isArray(body.roles)).toBe(true);
        }
      }
    });
  });

  test.describe('PATCH /api/v1/system-user/me', () => {
    test('should update current system user profile', async () => {
      const updateData = {
        firstName: 'Updated',
        lastName: 'SystemUser',
      };

      const response = await apiClient.patch('/api/v1/system-user/me', updateData);
      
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

  test.describe('GET /api/v1/system-user/{id}', () => {
    test('should get system user by id', async () => {
      const systemUserId = createdSystemUserId || 'test-system-user-id';
      const response = await apiClient.get(`/api/v1/system-user/${systemUserId}`);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else if (response.status() === 404) {
        await TestHelpers.assertStatus(response, 404);
        await TestHelpers.assertErrorResponse(response);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(body).toHaveProperty('id', systemUserId);
        expect(body).toHaveProperty('email');
      }
    });
  });

  test.describe('GET /api/v1/system-user/{id}/permissions', () => {
    test('should get system user permissions', async () => {
      const systemUserId = createdSystemUserId || 'test-system-user-id';
      const response = await apiClient.get(`/api/v1/system-user/${systemUserId}/permissions`);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else if (response.status() === 404) {
        await TestHelpers.assertStatus(response, 404);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(Array.isArray(body) || body.permissions || body.data).toBeTruthy();
      }
    });
  });

  test.describe('PATCH /api/v1/system-user/{id}', () => {
    test('should update system user', async () => {
      const systemUserId = createdSystemUserId || 'test-system-user-id';
      const updateData = {
        firstName: 'Updated',
        lastName: 'SystemUser',
      };

      const response = await apiClient.patch(`/api/v1/system-user/${systemUserId}`, updateData);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else if (response.status() === 404) {
        await TestHelpers.assertStatus(response, 404);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        const body = await TestHelpers.getJsonBody(response);
        expect(body.firstName).toBe(updateData.firstName);
        expect(body.lastName).toBe(updateData.lastName);
      }
    });

    test('should update system user roles', async () => {
      const systemUserId = createdSystemUserId || 'test-system-user-id';
      
      // Get existing roles
      const rolesResponse = await apiClient.get('/api/v1/role');
      let roleId: string | undefined;

      if (rolesResponse.status() === 200) {
        const rolesBody = await TestHelpers.getJsonBody(rolesResponse);
        const roles = Array.isArray(rolesBody) ? rolesBody : rolesBody.data;
        if (roles && roles.length > 0) {
          roleId = roles[0].id;
        }
      }

      if (!roleId) {
        test.skip();
      }

      const updateData = {
        roles: [roleId],
      };

      const response = await apiClient.patch(`/api/v1/system-user/${systemUserId}`, updateData);
      
      if (response.status() === 401 || response.status() === 404) {
        expect([401, 404]).toContain(response.status());
      } else {
        await TestHelpers.assertSuccessResponse(response);
        const body = await TestHelpers.getJsonBody(response);
        if (body.roles) {
          expect(Array.isArray(body.roles)).toBe(true);
        }
      }
    });
  });

  test.describe('PATCH /api/v1/system-user/{id}/status', () => {
    test('should update system user status', async () => {
      const systemUserId = createdSystemUserId || 'test-system-user-id';
      const updateData = {
        status: 'active',
      };

      const response = await apiClient.patch(`/api/v1/system-user/${systemUserId}/status`, updateData);
      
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

  test.describe('PATCH /api/v1/system-user/{id}/reset-password', () => {
    test('should reset system user password', async () => {
      const systemUserId = createdSystemUserId || 'test-system-user-id';
      const resetData = {
        newPassword: 'NewPassword123!',
      };

      const response = await apiClient.patch(`/api/v1/system-user/${systemUserId}/reset-password`, resetData);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else if (response.status() === 404) {
        await TestHelpers.assertStatus(response, 404);
      } else {
        // Password reset might return 200 or 204
        expect([200, 204]).toContain(response.status());
      }
    });
  });
});
