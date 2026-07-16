import fs from 'fs';
import path from 'path';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, getDocs, setDoc, deleteDoc, getDoc } from 'firebase/firestore';
import { Product, RepairBooking, Order, BlogPost, User, Coupon } from '../src/types';
import { INITIAL_PRODUCTS, BLOG_POSTS, MOCK_COUPONS } from '../src/data/mockData';
import firebaseConfig from '../firebase-applet-config.json';

const DB_FILE = path.join(process.cwd(), 'data', 'db.json');

// Ensure data directory exists
const dbDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

interface DatabaseSchema {
  products: Product[];
  repairs: RepairBooking[];
  orders: Order[];
  blogs: BlogPost[];
  users: User[];
  coupons: Coupon[];
  settings: {
    storeName: string;
    contactPhone: string;
    contactWhatsapp: string;
    contactEmail: string;
    address: string;
    hours: string;
    deliveryFeeAccra: number;
    deliveryFeeOther: number;
    referralPoints: number;
  };
}

const DEFAULT_SETTINGS = {
  storeName: 'SwiftCom Electronics',
  contactPhone: '+233 24 511 6789',
  contactWhatsapp: '+233245116789',
  contactEmail: 'sales@swiftcom.com',
  address: 'No. 12 Kwame Nkrumah Avenue, Circle, Accra, Ghana',
  hours: 'Mon - Sat: 8:00 AM - 7:00 PM | Sun: Closed',
  deliveryFeeAccra: 30,
  deliveryFeeOther: 80,
  referralPoints: 150
};

// Default seed data
const DEFAULT_DB_DATA: DatabaseSchema = {
  products: INITIAL_PRODUCTS,
  repairs: [],
  orders: [],
  blogs: BLOG_POSTS,
  users: [
    {
      id: 'user-admin',
      email: 'kwanair@gmail.com',
      name: 'SwiftCom Admin',
      phoneNumber: '+233 24 511 6789',
      address: 'Circle, Accra',
      loyaltyPoints: 1000,
      referralCode: 'SWIFTADMIN',
      isAdmin: true
    },
    {
      id: 'user-customer',
      email: 'customer@swiftcom.com',
      name: 'Kofi Mensah',
      phoneNumber: '+233 20 888 1234',
      address: 'East Legon, Accra',
      loyaltyPoints: 200,
      referralCode: 'KOFISWIFT',
      isAdmin: false
    }
  ],
  coupons: MOCK_COUPONS,
  settings: DEFAULT_SETTINGS
};

// Initialize memory cache
let memDb: DatabaseSchema = { ...DEFAULT_DB_DATA };

// Write locally to file as fallback
function saveToLocalDisk(data: DatabaseSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('[Local Backup DB Error] Failed to write backup file:', error);
  }
}

// Read locally from file as startup fallback
function loadFromLocalDisk(): DatabaseSchema {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('[Local Backup DB Error] Failed to read backup file:', error);
  }
  return { ...DEFAULT_DB_DATA };
}

// Initialize memory cache on startup with local copy
memDb = loadFromLocalDisk();

// Initialize Firebase client on server-side
let firestoreDb: any = null;
try {
  if (firebaseConfig && firebaseConfig.projectId) {
    const app = initializeApp(firebaseConfig);
    firestoreDb = getFirestore(app, firebaseConfig.firestoreDatabaseId);
    console.log('[Firestore] Successfully initialized server-side Firebase connection to database:', firebaseConfig.firestoreDatabaseId);
  }
} catch (err) {
  console.warn('[Firestore Init Warning] Firebase failed to initialize on the backend server. Running in ultra-robust fallback mode:', err);
}

// Flag to track initial sync progress
let isFirstSyncCompleted = false;

// Async function to load Firestore collections on startup
async function syncFromFirestore() {
  if (!firestoreDb) return;
  console.log('[Firestore] Syncing collections from cloud...');
  try {
    // 1. Products
    const productsSnap = await getDocs(collection(firestoreDb, 'products'));
    if (!productsSnap.empty) {
      const fetchedProducts: Product[] = [];
      productsSnap.forEach(docSnap => {
        fetchedProducts.push(docSnap.data() as Product);
      });
      memDb.products = fetchedProducts;
    } else {
      // Seed Firestore products
      console.log('[Firestore Seed] Seeding products collection...');
      for (const p of memDb.products) {
        await setDoc(doc(firestoreDb, 'products', p.id), p);
      }
    }

    // 2. Repairs
    const repairsSnap = await getDocs(collection(firestoreDb, 'repairs'));
    if (!repairsSnap.empty) {
      const fetchedRepairs: RepairBooking[] = [];
      repairsSnap.forEach(docSnap => {
        fetchedRepairs.push(docSnap.data() as RepairBooking);
      });
      // Sort by status or date if needed, we keep it chronological
      memDb.repairs = fetchedRepairs;
    } else if (memDb.repairs.length > 0) {
      console.log('[Firestore Seed] Seeding repairs collection...');
      for (const r of memDb.repairs) {
        await setDoc(doc(firestoreDb, 'repairs', r.id), r);
      }
    }

    // 3. Orders
    const ordersSnap = await getDocs(collection(firestoreDb, 'orders'));
    if (!ordersSnap.empty) {
      const fetchedOrders: Order[] = [];
      ordersSnap.forEach(docSnap => {
        fetchedOrders.push(docSnap.data() as Order);
      });
      memDb.orders = fetchedOrders;
    } else if (memDb.orders.length > 0) {
      console.log('[Firestore Seed] Seeding orders collection...');
      for (const o of memDb.orders) {
        await setDoc(doc(firestoreDb, 'orders', o.id), o);
      }
    }

    // 4. Blogs
    const blogsSnap = await getDocs(collection(firestoreDb, 'blogs'));
    if (!blogsSnap.empty) {
      const fetchedBlogs: BlogPost[] = [];
      blogsSnap.forEach(docSnap => {
        fetchedBlogs.push(docSnap.data() as BlogPost);
      });
      memDb.blogs = fetchedBlogs;
    } else {
      console.log('[Firestore Seed] Seeding blogs collection...');
      for (const b of memDb.blogs) {
        await setDoc(doc(firestoreDb, 'blogs', b.id), b);
      }
    }

    // 5. Users
    const usersSnap = await getDocs(collection(firestoreDb, 'users'));
    if (!usersSnap.empty) {
      const fetchedUsers: User[] = [];
      usersSnap.forEach(docSnap => {
        fetchedUsers.push(docSnap.data() as User);
      });
      memDb.users = fetchedUsers;
    } else {
      console.log('[Firestore Seed] Seeding users collection...');
      for (const u of memDb.users) {
        await setDoc(doc(firestoreDb, 'users', u.id), u);
      }
    }

    // 6. Coupons
    const couponsSnap = await getDocs(collection(firestoreDb, 'coupons'));
    if (!couponsSnap.empty) {
      const fetchedCoupons: Coupon[] = [];
      couponsSnap.forEach(docSnap => {
        fetchedCoupons.push(docSnap.data() as Coupon);
      });
      memDb.coupons = fetchedCoupons;
    } else {
      console.log('[Firestore Seed] Seeding coupons collection...');
      for (const c of memDb.coupons) {
        await setDoc(doc(firestoreDb, 'coupons', c.code), c);
      }
    }

    // 7. Settings
    const settingsDoc = await getDoc(doc(firestoreDb, 'settings', 'global'));
    if (settingsDoc.exists()) {
      memDb.settings = settingsDoc.data() as DatabaseSchema['settings'];
    } else {
      console.log('[Firestore Seed] Seeding settings document...');
      await setDoc(doc(firestoreDb, 'settings', 'global'), memDb.settings);
    }

    isFirstSyncCompleted = true;
    console.log('[Firestore] Complete synchronization finished successfully! Caches are primed.');
    saveToLocalDisk(memDb);
  } catch (error) {
    console.error('[Firestore Sync Error] Critical error during Firestore setup/sync:', error);
  }
}

// Perform initial async synchronization on boot
syncFromFirestore().catch(err => {
  console.error('[Firestore Async Boot Warning] Initial startup sync encountered warning:', err);
});

// Sync a collection in background
async function syncCollectionToCloud<T extends { id?: string; code?: string }>(
  collectionName: string, 
  newItems: T[], 
  idField: 'id' | 'code' = 'id'
) {
  if (!firestoreDb) return;
  try {
    // 1. Get existing cloud documents to delete stale items
    const snap = await getDocs(collection(firestoreDb, collectionName));
    const cloudIds = new Set<string>();
    snap.forEach(d => cloudIds.add(d.id));

    // 2. Set/update all current memory items
    const currentIds = new Set<string>();
    for (const item of newItems) {
      const docId = (item[idField] as string) || 'unknown';
      currentIds.add(docId);
      await setDoc(doc(firestoreDb, collectionName, docId), item);
    }

    // 3. Delete any items present in cloud but no longer in current memory (stale/deleted items)
    for (const cloudId of cloudIds) {
      if (!currentIds.has(cloudId)) {
        await deleteDoc(doc(firestoreDb, collectionName, cloudId));
      }
    }
    console.log(`[Firestore Sync] Successfully pushed changes to collection "${collectionName}"`);
  } catch (err) {
    console.error(`[Firestore Sync Error] Storing updates for "${collectionName}" failed:`, err);
  }
}

// Exported DB module implementing high-speed memory cache read/writes with persistent background Firestore replication
export const db = {
  getProducts: () => memDb.products,
  saveProducts: (products: Product[]) => {
    memDb.products = products;
    saveToLocalDisk(memDb);
    syncCollectionToCloud('products', products).catch(e => console.error('[Firestore BG Sync Warning]', e));
  },
  
  getRepairs: () => memDb.repairs,
  saveRepairs: (repairs: RepairBooking[]) => {
    memDb.repairs = repairs;
    saveToLocalDisk(memDb);
    syncCollectionToCloud('repairs', repairs).catch(e => console.error('[Firestore BG Sync Warning]', e));
  },

  getOrders: () => memDb.orders,
  saveOrders: (orders: Order[]) => {
    memDb.orders = orders;
    saveToLocalDisk(memDb);
    syncCollectionToCloud('orders', orders).catch(e => console.error('[Firestore BG Sync Warning]', e));
  },

  getBlogs: () => memDb.blogs,
  saveBlogs: (blogs: BlogPost[]) => {
    memDb.blogs = blogs;
    saveToLocalDisk(memDb);
    syncCollectionToCloud('blogs', blogs).catch(e => console.error('[Firestore BG Sync Warning]', e));
  },

  getUsers: () => memDb.users,
  saveUsers: (users: User[]) => {
    memDb.users = users;
    saveToLocalDisk(memDb);
    syncCollectionToCloud('users', users).catch(e => console.error('[Firestore BG Sync Warning]', e));
  },

  getCoupons: () => memDb.coupons,
  saveCoupons: (coupons: Coupon[]) => {
    memDb.coupons = coupons;
    saveToLocalDisk(memDb);
    syncCollectionToCloud('coupons', coupons, 'code').catch(e => console.error('[Firestore BG Sync Warning]', e));
  },

  getSettings: () => memDb.settings,
  saveSettings: (settings: DatabaseSchema['settings']) => {
    memDb.settings = settings;
    saveToLocalDisk(memDb);
    if (firestoreDb) {
      setDoc(doc(firestoreDb, 'settings', 'global'), settings)
        .then(() => console.log('[Firestore Settings Sync] Saved updated global configuration.'))
        .catch(e => console.error('[Firestore Settings Sync Error]', e));
    }
  }
};
