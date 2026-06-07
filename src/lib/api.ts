import ProductFallback from '@/data/Product.json';
import PostsFallback from '@/data/Posts.json';
import type { CreateProductPayload, Post, Product } from '@/types/ecommerce';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

async function apiFetch<T>(endpoint: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${endpoint}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getProducts(params?: {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
}): Promise<Product[]> {
  const query = new URLSearchParams();
  if (params?.category) query.set('category', params.category);
  if (params?.search) query.set('search', params.search);
  if (params?.minPrice !== undefined)
    query.set('minPrice', String(params.minPrice));
  if (params?.maxPrice !== undefined)
    query.set('maxPrice', String(params.maxPrice));

  const qs = query.toString();
  const data = await apiFetch<Product[]>(
    `/products${qs ? `?${qs}` : ''}`,
  );
  if (!data || data.length === 0) {
    return ProductFallback as Product[];
  }
  return data;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const data = await apiFetch<Product>(`/products/${slug}`);
  if (data) return data;
  return (
    (ProductFallback as Product[]).find((p) => p.slug === slug) ?? null
  );
}

export async function getPosts(): Promise<Post[]> {
  const data = await apiFetch<Post[]>('/posts');
  if (!data || data.length === 0) {
    return PostsFallback as Post[];
  }
  return data;
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const data = await apiFetch<Post>(`/posts/${slug}`);
  if (data) return data;
  return (PostsFallback as Post[]).find((p) => p.slug === slug) ?? null;
}

export async function createProduct(
  payload: CreateProductPayload,
): Promise<Product | null> {
  try {
    const res = await fetch(`${API_URL}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    return (await res.json()) as Product;
  } catch {
    return null;
  }
}

export async function createOrder(payload: {
  customerName: string;
  email: string;
  phone?: string;
  address: string;
  items: Array<{
    productId: number;
    title: string;
    price: number;
    quantity: number;
    image?: string;
  }>;
  total: number;
}) {
  try {
    const res = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
