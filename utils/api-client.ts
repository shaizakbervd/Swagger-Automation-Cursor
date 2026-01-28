import { APIRequestContext, APIResponse } from '@playwright/test';

export class ApiClient {
  private request: APIRequestContext;
  private baseURL: string;
  private bearerToken?: string;

  constructor(
    request: APIRequestContext,
    baseURL: string = 'https://api-qa.askeddy.com',
    bearerToken?: string
  ) {
    this.request = request;
    this.baseURL = baseURL;
    this.bearerToken = bearerToken;
  }

  private getHeaders(additionalHeaders: Record<string, string> = {}): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...additionalHeaders,
    };

    if (this.bearerToken) {
      headers['Authorization'] = `Bearer ${this.bearerToken}`;
    }

    return headers;
  }

  async get(
    endpoint: string,
    params?: Record<string, string | number | boolean>,
    headers?: Record<string, string>
  ): Promise<APIResponse> {
    const url = new URL(endpoint, this.baseURL);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, String(value));
      });
    }

    return this.request.get(url.toString(), {
      headers: this.getHeaders(headers),
    });
  }

  async post(
    endpoint: string,
    body?: any,
    headers?: Record<string, string>,
    params?: Record<string, string | number | boolean>
  ): Promise<APIResponse> {
    const url = new URL(endpoint, this.baseURL);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, String(value));
      });
    }
    return this.request.post(url.toString(), {
      headers: this.getHeaders(headers),
      data: body,
    });
  }

  async patch(
    endpoint: string,
    body?: any,
    headers?: Record<string, string>
  ): Promise<APIResponse> {
    const url = new URL(endpoint, this.baseURL);
    return this.request.patch(url.toString(), {
      headers: this.getHeaders(headers),
      data: body,
    });
  }

  async delete(
    endpoint: string,
    headers?: Record<string, string>
  ): Promise<APIResponse> {
    const url = new URL(endpoint, this.baseURL);
    return this.request.delete(url.toString(), {
      headers: this.getHeaders(headers),
    });
  }

  setBearerToken(token: string) {
    this.bearerToken = token;
  }

  clearAuth() {
    this.bearerToken = undefined;
  }
}
