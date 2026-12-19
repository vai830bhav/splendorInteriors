import storeData from './store.json';
import { resolveAssetUrl } from '../lib/format';
import type { HomepageBanner, PublicStoreConfig } from '../types';

export const STORE_CONFIG: PublicStoreConfig = storeData.store;
export const HOMEPAGE_BANNERS: HomepageBanner[] = (
  storeData.banners as HomepageBanner[]
).map((b) => ({
  ...b,
  imageUrl: resolveAssetUrl(b.imageUrl),
}));
