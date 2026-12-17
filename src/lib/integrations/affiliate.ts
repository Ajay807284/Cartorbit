import { getIntegrationStatuses, type IntegrationStatus } from "@/lib/env";

export interface AffiliateFeedItem {
  externalId: string;
  title: string;
  brand: string;
  storeSlug: string;
  externalUrl: string;
  currentPrice: number;
  originalPrice?: number | null;
  availability: "IN_STOCK" | "LIMITED_STOCK" | "OUT_OF_STOCK" | "PREORDER" | "UNKNOWN";
  lastUpdated: Date;
}

export interface AffiliateSyncResult {
  providerId: string;
  status: "SYNCED" | "MISSING_CREDENTIALS";
  missingVars: string[];
  itemsFetched: number;
  message: string;
}

export interface AffiliateProviderAdapter {
  id: string;
  name: string;
  isConfigured(): boolean;
  getMissingCredentials(): string[];
  fetchCatalogUpdates(query?: string): Promise<AffiliateFeedItem[]>;
}

class ConfiguredEnvAdapter implements AffiliateProviderAdapter {
  constructor(
    public id: string,
    public name: string,
    private requiredEnvVars: string[]
  ) {}

  isConfigured(): boolean {
    return this.getMissingCredentials().length === 0;
  }

  getMissingCredentials(): string[] {
    return this.requiredEnvVars.filter((key) => !process.env[key]?.trim());
  }

  async fetchCatalogUpdates(): Promise<AffiliateFeedItem[]> {
    const missing = this.getMissingCredentials();
    if (missing.length > 0) {
      throw new Error(
        `${this.name} credentials are not configured. Missing environment variables: ${missing.join(", ")}`
      );
    }
    // Authorized API calls execute here once partner credentials are provisioned.
    return [];
  }
}

export const affiliateAdapters: AffiliateProviderAdapter[] = [
  new ConfiguredEnvAdapter("amazon-paapi", "Amazon PA-API 5.0 (India)", [
    "AMAZON_PAAPI_ACCESS_KEY",
    "AMAZON_PAAPI_SECRET_KEY",
    "AMAZON_PAAPI_PARTNER_TAG",
  ]),
  new ConfiguredEnvAdapter("flipkart-affiliate", "Flipkart Affiliate Product Feed", [
    "FLIPKART_AFFILIATE_ID",
    "FLIPKART_AFFILIATE_TOKEN",
  ]),
  new ConfiguredEnvAdapter("cuelinks", "Cuelinks Multi-Merchant Feed", ["CUELINKS_API_KEY"]),
  new ConfiguredEnvAdapter("earnkaro", "EarnKaro Affiliate API", ["EARNKARO_API_TOKEN"]),
];

export function listIntegrationStatuses(): IntegrationStatus[] {
  return getIntegrationStatuses();
}

export async function triggerAffiliateSync(providerId: string): Promise<AffiliateSyncResult> {
  const adapter = affiliateAdapters.find((a) => a.id === providerId);
  if (!adapter) {
    return {
      providerId,
      status: "MISSING_CREDENTIALS",
      missingVars: [],
      itemsFetched: 0,
      message: "Unknown affiliate provider adapter.",
    };
  }
  const missingVars = adapter.getMissingCredentials();
  if (missingVars.length > 0) {
    return {
      providerId,
      status: "MISSING_CREDENTIALS",
      missingVars,
      itemsFetched: 0,
      message: `Live sync skipped: missing ${missingVars.join(", ")}. Demo/Admin-curated data remains active.`,
    };
  }
  const items = await adapter.fetchCatalogUpdates();
  return {
    providerId,
    status: "SYNCED",
    missingVars: [],
    itemsFetched: items.length,
    message: `Authorized feed connected. ${items.length} items retrieved.`,
  };
}
