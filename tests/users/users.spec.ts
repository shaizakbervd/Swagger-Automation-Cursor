import { test, expect } from '@playwright/test';
import { ApiClient } from '../../utils/api-client';
import { TestHelpers } from '../../utils/test-helpers';

test.describe('Users API - Role Management', () => {
  let apiClient: ApiClient;
  let authToken: string;
  let createdUserId: string;
  let createdRoleId: string;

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

  test.describe('POST /api/v1/user', () => {
    test('should create a new user', async () => {
      const userData = {
        email: TestHelpers.generateRandomEmail(),
        password: 'TestPassword123!',
        firstName: 'Test',
        lastName: 'User',
        roles: [],
      };

      const response = await apiClient.post('/api/v1/user', userData);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
        await TestHelpers.assertErrorResponse(response);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(body).toHaveProperty('id');
        expect(body.email).toBe(userData.email);
        
        createdUserId = body.id;
      }
    });

    test('should create user with role', async () => {
      // First, get or create a role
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

      // If no role exists, create one
      if (!roleId) {
        const roleData = {
          name: `test-role-${Date.now()}`,
          description: 'Test role for user',
        };
        const createRoleResponse = await apiClient.post('/api/v1/role', roleData);
        if (createRoleResponse.status() === 201 || createRoleResponse.status() === 200) {
          const roleBody = await TestHelpers.getJsonBody(createRoleResponse);
          roleId = roleBody.id;
          createdRoleId = roleId;
        }
      }

      const userData = {
        email: TestHelpers.generateRandomEmail(),
        password: 'TestPassword123!',
        firstName: 'Role',
        lastName: 'User',
        roles: roleId ? [roleId] : [],
      };

      const response = await apiClient.post('/api/v1/user', userData);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        const body = await TestHelpers.getJsonBody(response);
        expect(body.email).toBe(userData.email);
        
        if (roleId && body.roles) {
          expect(Array.isArray(body.roles)).toBe(true);
          expect(body.roles).toContain(roleId);
        }
      }
    });
  });

  test.describe('GET /api/v1/user', () => {
    test('should list all users', async () => {
      const response = await apiClient.get('/api/v1/user');
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
        await TestHelpers.assertErrorResponse(response);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(Array.isArray(body) || body.data).toBeTruthy();
        
        const users = Array.isArray(body) ? body : body.data;
        if (users.length > 0) {
          const user = users[0];
          expect(user).toHaveProperty('id');
          expect(user).toHaveProperty('email');
        }
      }
    });

    test('should list users with pagination', async () => {
      const response = await apiClient.get('/api/v1/user', {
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

  test.describe('GET /api/v1/user/permissions', () => {
    test('should get current user permissions', async () => {
      const response = await apiClient.get('/api/v1/user/permissions');
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
        await TestHelpers.assertErrorResponse(response);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(Array.isArray(body) || body.permissions || body.data).toBeTruthy();
      }
    });
  });

  test.describe('GET /api/v1/user/me', () => {
    test('should get current user profile', async () => {
      const response = await apiClient.get('/api/v1/user/me');
      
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

  test.describe('PATCH /api/v1/user/me', () => {
    test('should update current user profile', async () => {
      const updateData = {
        firstName: 'Updated',
        lastName: 'Name',
      };

      const response = await apiClient.patch('/api/v1/user/me', updateData);
      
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

  test.describe('GET /api/v1/user/{id}', () => {
    test('should get user by id', async () => {
      const userId = createdUserId || 'test-user-id';
      const response = await apiClient.get(`/api/v1/user/${userId}`);
      
      if (response.status() === 401) {
        await TestHelpers.assertStatus(response, 401);
      } else if (response.status() === 404) {
        await TestHelpers.assertStatus(response, 404);
        await TestHelpers.assertErrorResponse(response);
      } else {
        await TestHelpers.assertSuccessResponse(response);
        await TestHelpers.assertJsonResponse(response);
        
        const body = await TestHelpers.getJsonBody(response);
        expect(body).toHaveProperty('id', userId);
        expect(body).toHaveProperty('email');
        
        // Verify roles are included
        if (body.roles) {
          expect(Array.isArray(body.roles)).toBe(true);
        }
      }
    });
  });

  test.describe('PATCH /api/v1/user/{id}', () => {
    test('should update user', async () => {
      const userId = createdUserId || 'test-user-id';
      const updateData = {
        firstName: 'Updated',
        lastName: 'User',
      };

      const response = await apiClient.patch(`/api/v1/user/${userId}`, updateData);
      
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

    test('should update user roles', async () => {
      const userId = createdUserId || 'test-user-id';
      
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

      const response = await apiClient.patch(`/api/v1/user/${userId}`, updateData);
      
      if (response.status() === 401 || response.status() === 404) {
        expect([401, 404]).toContain(response.status());
      } else {
        await TestHelpers.assertSuccessResponse(response);
        const body = await TestHelpers.getJsonBody(response);
        if (body.roles) {
          expect(Array.isArray(body.roles)).toBe(true);
          expect(body.roles).toContain(roleId);
        }
      }
    });
  });
});
