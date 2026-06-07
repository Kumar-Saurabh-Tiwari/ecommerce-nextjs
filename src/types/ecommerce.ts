export interface Product {
  id: number;
  slug: string;
  image: string;
  bannerImg: string;
  category: string;
  title: string;
  author: string;
  publishedDate: string;
  price: string;
  descripTion: string;
}

export interface Post {
  id: number;
  slug: string;
  image: string;
  bannerImg: string;
  category: string;
  title: string;
  author: string;
  publishedDate: string;
  descripTion: string;
}

export interface CreateProductPayload {
  title: string;
  price: string;
  category?: string;
  descripTion?: string;
  slug?: string;
  image?: string;
  bannerImg?: string;
  author?: string;
}
