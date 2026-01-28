import { expect, APIResponse } from '@playwright/test';

export class TestHelpers {
  /**
   * Assert that the response status is successful (2xx)
   */
  static async assertSuccessResponse(response: APIResponse) {
    expect(response.status()).toBeGreaterThanOrEqual(200);
    expect(response.status()).toBeLessThan(300);
  }

  /**
   * Assert that the response status matches the expected status
   */
  static async assertStatus(response: APIResponse, expectedStatus: number) {
    expect(response.status()).toBe(expectedStatus);
  }

  /**
   * Assert that the response is JSON
   */
  static async assertJsonResponse(response: APIResponse) {
    const contentType = response.headers()['content-type'];
    expect(contentType).toContain('application/json');
  }

  /**
   * Assert that the response body contains the expected fields
   */
  static async assertResponseFields(
    response: APIResponse,
    expectedFields: string[]
  ) {
    const body = await response.json();
    expectedFields.forEach((field) => {
      expect(body).toHaveProperty(field);
    });
  }

  /**
   * Assert that the response body matches the expected structure
   */
  static async assertResponseStructure(
    response: APIResponse,
    expectedStructure: any
  ) {
    const body = await response.json();
    expect(body).toMatchObject(expectedStructure);
  }

  /**
   * Assert error response structure
   */
  static async assertErrorResponse(response: APIResponse) {
    const body = await response.json();
    // Check if response has either 'error' or 'message' property (common error response formats)
    const hasError = body.hasOwnProperty('error');
    const hasMessage = body.hasOwnProperty('message');
    expect(hasError || hasMessage).toBe(true);
  }

  /**
   * Get response body as JSON
   */
  static async getJsonBody(response: APIResponse): Promise<any> {
    return response.json();
  }

  /**
   * Generate random email
   */
  static generateRandomEmail(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    return `test${timestamp}${random}@example.com`;
  }

  /**
   * Generate random string
   */
  static generateRandomString(length: number = 10): string {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  /**
   * Extract token from login response
   */
  static async extractToken(response: APIResponse): Promise<string | null> {
    const body = await response.json();
    return body.token || body.accessToken || body.access_token || null;
  }

  /**
   * Wait for a specified amount of time
   */
  static async wait(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
