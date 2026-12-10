import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  query,
  where,
  orderBy,
  Timestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Product, Booking, Review, UserProfile } from './types';

// ─────────────────────────────────────────────
// PRODUCTS
// ─────────────────────────────────────────────

function mapProduct(id: string, data: any): Product {
  return {
    id,
    name: data.name ?? '',
    description: data.description ?? '',
    price: Number(data.price ?? 0),
    discountPrice: data.discountPrice != null ? Number(data.discountPrice) : null,
    category: data.category ?? '',
    stock: Number(data.stock ?? 0),
    images: Array.isArray(data.images) ? data.images : [],
    isActive: data.isActive ?? true,
    createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
    updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : new Date(),
  };
}

export async function getAllProducts(): Promise<Product[]> {
  const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => mapProduct(d.id, d.data()))
    .filter((p) => p.isActive);
}

export async function getProductById(id: string): Promise<Product | null> {
  const ref = doc(db, 'products', id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return mapProduct(snap.id, snap.data());
}

// ─────────────────────────────────────────────
// BOOKINGS ("reserve this item / request a callback")
// ─────────────────────────────────────────────

/**
 * Creates a booking and mirrors a lightweight reference to it under the
 * customer's profile (users/{uid}/orders/{bookingId}), so orders can be
 * tracked per-user without needing a composite query against `bookings`.
 * The booking ID is generated up front and reused for both documents, and
 * both writes happen in a single atomic batch — either both succeed or
 * neither does, so the two collections can never drift out of sync.
 */
export async function createBooking(input: {
  userId: string;
  productId: string;
  productName: string;
  phone: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
}): Promise<string> {
  const bookingRef = doc(collection(db, 'bookings'));
  const userOrderRef = doc(db, 'users', input.userId, 'orders', bookingRef.id);
  const createdAt = Timestamp.now();

  const bookingPayload = {
    userId: input.userId,
    productId: input.productId,
    productName: input.productName,
    phone: input.phone,
    address: input.address,
    latitude: input.latitude ?? null,
    longitude: input.longitude ?? null,
    status: 'pending' as const,
    createdAt,
  };

  const batch = writeBatch(db);
  batch.set(bookingRef, bookingPayload);
  batch.set(userOrderRef, {
    bookingId: bookingRef.id,
    productId: input.productId,
    productName: input.productName,
    status: 'pending' as const,
    createdAt,
  });
  await batch.commit();

  return bookingRef.id;
}

export async function getBookingsForUser(userId: string): Promise<Booking[]> {
  const q = query(
    collection(db, 'bookings'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      userId: data.userId,
      productId: data.productId,
      productName: data.productName,
      phone: data.phone,
      address: data.address,
      latitude: data.latitude ?? null,
      longitude: data.longitude ?? null,
      status: data.status ?? 'pending',
      createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
    };
  });
}

// ─────────────────────────────────────────────
// REVIEWS (feedback & rating, per product)
// ─────────────────────────────────────────────

export async function getReviewsForProduct(productId: string): Promise<Review[]> {
  const q = query(
    collection(db, 'products', productId, 'reviews'),
    orderBy('createdAt', 'desc'),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      productId,
      userId: data.userId,
      userName: data.userName,
      rating: Number(data.rating ?? 0),
      comment: data.comment ?? '',
      createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
    };
  });
}

export async function addReview(input: {
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
}): Promise<void> {
  await addDoc(collection(db, 'products', input.productId, 'reviews'), {
    userId: input.userId,
    userName: input.userName,
    rating: input.rating,
    comment: input.comment,
    createdAt: Timestamp.now(),
  });
}

// ─────────────────────────────────────────────
// USER PROFILE
// ─────────────────────────────────────────────

export async function upsertUserProfile(profile: UserProfile): Promise<void> {
  await setDoc(
    doc(db, 'users', profile.uid),
    {
      name: profile.name,
      email: profile.email,
      phone: profile.phone ?? null,
      createdAt: Timestamp.fromDate(profile.createdAt),
    },
    { merge: true },
  );
}

/** Updates only the fields passed in; never touches the others. */
export async function updateUserProfile(
  uid: string,
  fields: Partial<Pick<UserProfile, 'name' | 'phone' | 'address' | 'latitude' | 'longitude' | 'photoURL'>>,
): Promise<void> {
  const data: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(fields)) {
    if (value !== undefined) data[key] = value;
  }
  await setDoc(doc(db, 'users', uid), data, { merge: true });
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    uid,
    name: data.name ?? '',
    email: data.email ?? '',
    phone: data.phone ?? undefined,
    address: data.address ?? undefined,
    latitude: data.latitude ?? null,
    longitude: data.longitude ?? null,
    photoURL: data.photoURL ?? undefined,
    createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
  };
}