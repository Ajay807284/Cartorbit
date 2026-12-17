export type UserRoleType = "USER" | "ADMIN";
export type StoreCategoryType = "GENERAL" | "FASHION" | "ELECTRONICS" | "BEAUTY" | "SPECIALTY";
export type AvailabilityType =
  | "IN_STOCK"
  | "LIMITED_STOCK"
  | "OUT_OF_STOCK"
  | "PREORDER"
  | "UNKNOWN";
export type DataSourceType = "DEMO" | "ADMIN_MANAGED" | "AFFILIATE_API" | "AUTHORIZED_FEED";

export interface UserDTO {
  id: string;
  name: string;
  firstName: string | null;
  email: string;
  role: UserRoleType;
  avatarUrl: string | null;
  mobileNumber: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  preferredTheme: string;
  createdAt: string;
}

export interface StoreDTO {
  id: string;
  name: string;
  slug: string;
  category: StoreCategoryType;
  description: string;
  logoUrl: string;
  websiteUrl: string;
  accentColor: string;
  affiliateSupported: boolean;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
  listingCount?: number;
}

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
  imageUrl: string;
  accentColor: string;
  sortOrder: number;
  isActive: boolean;
  productCount?: number;
}

export interface PriceHistoryDTO {
  id: string;
  price: number;
  originalPrice: number | null;
  dataSource: DataSourceType;
  recordedAt: string;
}

export interface ListingDTO {
  id: string;
  productId: string;
  storeId: string;
  store: {
    id: string;
    name: string;
    slug: string;
    category: StoreCategoryType;
    logoUrl: string;
    websiteUrl: string;
    accentColor: string;
  };
  externalUrl: string;
  currentPrice: number;
  originalPrice: number | null;
  discountPercent: number | null;
  currency: string;
  availability: AvailabilityType;
  rating: number | null;
  reviewCount: number | null;
  dataSource: DataSourceType;
  lastUpdated: string;
  isActive: boolean;
  priceHistory?: PriceHistoryDTO[];
}

export interface ProductImageDTO {
  id: string;
  url: string;
  altText: string;
  sortOrder: number;
}

export interface ProductSummaryDTO {
  id: string;
  title: string;
  slug: string;
  brand: string;
  description: string;
  baseImageUrl: string;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  popularityScore: number;
  averageRating: number | null;
  reviewCount: number | null;
  isFeatured: boolean;
  isTrending: boolean;
  isVisible: boolean;
  isDemoData: boolean;
  createdAt: string;
  lowestPrice: number | null;
  highestOriginalPrice: number | null;
  bestDiscountPercent: number | null;
  primaryStore: {
    id: string;
    name: string;
    slug: string;
    logoUrl: string;
    accentColor: string;
    externalUrl: string;
    availability: AvailabilityType;
    dataSource: DataSourceType;
  } | null;
  storeCount: number;
  bestAvailability: AvailabilityType;
}

export interface ProductDetailDTO extends ProductSummaryDTO {
  specifications: Record<string, string>;
  images: ProductImageDTO[];
  listings: ListingDTO[];
  relatedProducts: ProductSummaryDTO[];
  isWishlisted?: boolean;
}

export interface SearchResultsDTO {
  query: string;
  products: ProductSummaryDTO[];
  stores: StoreDTO[];
  categories: CategoryDTO[];
  brands: string[];
}
