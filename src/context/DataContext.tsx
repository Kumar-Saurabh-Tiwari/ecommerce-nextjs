'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import ProductFallback from '@/data/Product.json';
import PostsFallback from '@/data/Posts.json';
import { getPosts, getProducts } from '@/lib/api';
import type { Post, Product } from '@/types/ecommerce';

interface DataContextValue {
  products: Product[];
  posts: Post[];
  isLoading: boolean;
  refreshData: () => Promise<void>;
}

const DataContext = createContext<DataContextValue>({
  products: ProductFallback as Product[],
  posts: PostsFallback as Post[],
  isLoading: true,
  refreshData: async () => {},
});

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(
    ProductFallback as Product[],
  );
  const [posts, setPosts] = useState<Post[]>(PostsFallback as Post[]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshData = useCallback(async () => {
    const [fetchedProducts, fetchedPosts] = await Promise.all([
      getProducts(),
      getPosts(),
    ]);
    setProducts(fetchedProducts);
    setPosts(fetchedPosts);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  return (
    <DataContext.Provider
      value={{ products, posts, isLoading, refreshData }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useProducts(): Product[] {
  return useContext(DataContext).products;
}

export function usePosts(): Post[] {
  return useContext(DataContext).posts;
}

export function useDataLoading(): boolean {
  return useContext(DataContext).isLoading;
}

export function useRefreshData(): () => Promise<void> {
  return useContext(DataContext).refreshData;
}
