import { APIRequestContext, APIResponse } from '@playwright/test';
import { ENV } from '../utils/env';

export interface RequestOptions {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  url: string;
  headers?: Record<string, string>;
  params?: Record<string, string | number>;
  form?: Record<string, string | number>;
  data?: any;
}

export interface ApiResponseWrapper<T = any> {
  status: number;
  ok: boolean;
  data: T;
  rawResponse: APIResponse;
}

/**
 * Reusable API Client Layer built on Playwright's APIRequestContext.
 * Handles request execution, error capturing, logging, and status verification.
 */
export class ApiClient {
  private requestContext: APIRequestContext;
  private baseUrl: string;

  constructor(requestContext: APIRequestContext, baseUrl: string = ENV.API_BASE_URL) {
    this.requestContext = requestContext;
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  /**
   * Central method to execute requests with error capturing & logging.
   */
  async executeRequest<T = any>(options: RequestOptions): Promise<ApiResponseWrapper<T>> {
    const fullUrl = options.url.startsWith('http')
      ? options.url
      : `${this.baseUrl}${options.url.startsWith('/') ? '' : '/'}${options.url}`;

    const fetchOptions: any = {};
    if (options.headers) fetchOptions.headers = options.headers;
    if (options.params) fetchOptions.params = options.params;
    if (options.form) fetchOptions.form = options.form;
    if (options.data) fetchOptions.data = options.data;

    let response: APIResponse;

    try {
      switch (options.method.toUpperCase()) {
        case 'GET':
          response = await this.requestContext.get(fullUrl, fetchOptions);
          break;
        case 'POST':
          response = await this.requestContext.post(fullUrl, fetchOptions);
          break;
        case 'PUT':
          response = await this.requestContext.put(fullUrl, fetchOptions);
          break;
        case 'DELETE':
          response = await this.requestContext.delete(fullUrl, fetchOptions);
          break;
        default:
          throw new Error(`Unsupported HTTP method: ${options.method}`);
      }
    } catch (err: any) {
      console.error(`[ApiClient Error] Request Failed: ${options.method} ${fullUrl}`, err.message);
      throw err;
    }

    const status = response.status();
    const ok = response.ok();
    let bodyData: any;

    const contentType = response.headers()['content-type'] || '';
    const textContent = await response.text();

    try {
      bodyData = JSON.parse(textContent);
    } catch {
      bodyData = textContent;
    }

    if (!ok && status >= 400) {
      console.warn(`[ApiClient Warning] HTTP ${status} for ${options.method} ${fullUrl}`);
    }

    return {
      status,
      ok,
      data: bodyData,
      rawResponse: response,
    };
  }

  // Operation 1: Get all products
  async getProductsList(): Promise<ApiResponseWrapper> {
    return this.executeRequest({
      method: 'GET',
      url: '/productsList',
    });
  }

  // Operation 2: Search products by keyword
  async searchProduct(searchTerm: string): Promise<ApiResponseWrapper> {
    return this.executeRequest({
      method: 'POST',
      url: '/searchProduct',
      form: { search_product: searchTerm },
    });
  }

  // Operation 3: Verify Login credentials
  async verifyLogin(email: string, pass: string): Promise<ApiResponseWrapper> {
    return this.executeRequest({
      method: 'POST',
      url: '/verifyLogin',
      form: { email, password: pass },
    });
  }
}
