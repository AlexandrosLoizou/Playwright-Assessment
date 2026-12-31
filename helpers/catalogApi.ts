import { expect, APIRequestContext } from '@playwright/test';
import 'dotenv/config';


export interface ProductCategory {
  usertype?: {
    usertype?: string;
  };
  category?: string;
}

export interface Product {
  id: number;
  name: string;
  price: string;
  brand: string;
  category?: ProductCategory;
}

export interface ProductsApiResponse {
  responseCode: number;
  products: Product[];
}

export interface CategoryFilterResult {
  count: number;
  items: Product[];
}

const DEFAULT_PRODUCTS_API_URL = process.env.PRODUCTS_API_URL;

/**
 * Fetches all products from the API and validates the response structure.
 */
export async function fetchAllProducts(
  request: APIRequestContext,
  url: string = DEFAULT_PRODUCTS_API_URL
): Promise<Product[]> {
  const response = await request.get(url);
  expect(response.ok(), `Expected OK response from ${url}, got ${response.status()}`).toBeTruthy();

  const rawText = await response.text();
  let body: ProductsApiResponse;
  try {
    body = JSON.parse(rawText) as ProductsApiResponse;
  } catch {
    throw new Error(`Failed to parse JSON from ${url}. Response started with: ${rawText.slice(0, 120)}`);
  }

  expect(body.responseCode, 'Expected responseCode to be 200').toBe(200);
  expect(Array.isArray(body.products), 'Expected products to be an array').toBeTruthy();

  return body.products;
}

/**
 * Filters products by usertype (e.g., "Women", "Men", "Kids") and category (e.g., "Dress", "Tops").
 */
export async function getCategoryFromApi(
  request: APIRequestContext,
  usertype: string,
  category: string,
  url: string = DEFAULT_PRODUCTS_API_URL
): Promise<CategoryFilterResult> {
  const products = await fetchAllProducts(request, url);

  const targetUser = usertype.trim().toLowerCase();
  const targetCat = category.trim().toLowerCase();

  const items = products.filter((p) => {
    const u = p.category?.usertype?.usertype?.trim().toLowerCase();
    const c = p.category?.category?.trim().toLowerCase();
    return u === targetUser && c === targetCat;
  });

  return { count: items.length, items };
}

/**
 * Parses a formatted price string like "Rs. 500" into a numeric value (500).
 */
export function parsePrice(price: string): number {
  const digits = price.replace(/[^0-9.]/g, '');
  const value = Number(digits);
  if (Number.isNaN(value)) {
    throw new Error(`Unable to parse price string: "${price}"`);
  }
  return value;
}