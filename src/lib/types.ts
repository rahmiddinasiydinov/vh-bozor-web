// Shapes returned by vh-bozor-back's /api (see its src/web/catalog.ts and src/web/api.ts).

export type Currency = 'UZS' | 'USD';
export type DetailField = 'breed' | 'age' | 'weight' | 'height';

export type Category = { slug: string; name: string; emoji: string; details: DetailField[] };
export type Region = { slug: string; name: string; districts: string[] };
export type Meta = { categories: Category[]; regions: Region[] };

export type MediaRef = { id: number; type: 'photo' | 'video' };
/** A file with its own (signed) API path, e.g. the owner's covers in /api/me. */
export type MediaLink = { url: string; type: 'photo' | 'video' };

export type Listing = {
  id: number;
  category: string;
  region: string;
  regionName: string;
  district: string;
  breed: string | null;
  age: string | null;
  weight: string | null;
  height: string | null;
  quantity: number | null;
  pricePerItem: boolean;
  price: number;
  currency: Currency;
  description: string;
  phone: string;
  status: 'approved' | 'sold';
  isTop: boolean;
  publishedAt: string | null;
  soldAt: string | null;
  media: MediaRef[];
  cover: MediaRef | null;
  postUrl: string | null;
};

export type ListingPage = { items: Listing[]; total: number; page: number; pages: number };

export type Stats = {
  forSale: number;
  sold: number;
  byCategory: Record<string, number>;
  byRegion: Record<string, number>;
};

export type OwnStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'sold' | 'withdrawn' | 'deleted';

export type Me = {
  user: {
    id: number;
    firstName: string | null;
    username: string | null;
    phone: string | null;
    /** Shared their phone in the bot; required to post. */
    registered: boolean;
    banned: boolean;
    /** Telegram profile photo, a path on the API (404 when there is none). */
    photoUrl: string | null;
  };
  listings: {
    id: number;
    category: string;
    region: string;
    district: string;
    price: number;
    currency: Currency;
    status: OwnStatus;
    rejectReason: string | null;
    editWaiting: boolean;
    /** Hidden from the website by the owner (approved or sold only); the channel post stays. */
    hidden: boolean;
    /** The owner asked to delete it; a moderator has not answered yet. */
    deleteRequested: boolean;
    createdAt: string;
    publishedAt: string | null;
    postUrl: string | null;
    breed: string | null;
    quantity: number | null;
    description: string;
    cover: MediaLink | null;
  }[];
};

/** GET /api/my/listings/:id: the owner's view of one listing, any status. */
export type OwnListing = Omit<Listing, 'status' | 'media' | 'cover'> & {
  status: OwnStatus;
  media: (MediaRef & { url: string })[];
  cover: (MediaRef & { url: string }) | null;
  rejectReason: string | null;
  editWaiting: boolean;
  hidden: boolean;
  deleteRequested: boolean;
  createdAt: string;
};

export type ApiError = { error: string; message: string };
