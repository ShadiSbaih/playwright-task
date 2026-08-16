import { ENV } from './env';

/**
 * Reusable URL Builder for constructing application URLs cleanly with paths & query params.
 */
export class UrlBuilder {
  private baseUrl: string;

  constructor(baseUrl: string = ENV.BASE_URL) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  /**
   * Build full URL given a path and optional query parameters.
   * Examples:
   * buildUrl('/products') -> 'https://automationexercise.com/products'
   * buildUrl('/products', { search: 'top' }) -> 'https://automationexercise.com/products?search=top'
   */
  public buildUrl(pathStr: string, queryParams?: Record<string, string | number>): string {
    const cleanPath = pathStr.startsWith('/') ? pathStr : `/${pathStr}`;
    const url = new URL(`${this.baseUrl}${cleanPath}`);

    if (queryParams) {
      Object.entries(queryParams).forEach(([key, val]) => {
        url.searchParams.append(key, String(val));
      });
    }

    return url.toString();
  }

  // Preset convenience routes
  public home(): string {
    return this.buildUrl('/');
  }

  public login(): string {
    return this.buildUrl('/login');
  }

  public products(search?: string): string {
    return search ? this.buildUrl('/products', { search }) : this.buildUrl('/products');
  }

  public productDetails(id: number | string): string {
    return this.buildUrl(`/product_details/${id}`);
  }

  public cart(): string {
    return this.buildUrl('/view_cart');
  }
}
