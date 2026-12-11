import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from "firebase/auth";
import { getFirestore, doc, setDoc, serverTimestamp, collection, addDoc, query, where, getDocs, deleteDoc, getDoc } from "firebase/firestore";
import { getDownloadURL, getStorage, ref, uploadBytes } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBdI0SjQwLR4UB77y3jxI52MriE_DvgVh4",
  authDomain: "chennai-grand-residency.firebaseapp.com",
  projectId: "chennai-grand-residency",
  storageBucket: "chennai-grand-residency.firebasestorage.app",
  messagingSenderId: "1038785828055",
  appId: "1:1038785828055:web:94cbd9d2debf45012d0c92",
  measurementId: "G-BFD0TF1TKT"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export const ADMIN_EMAIL = "jaseemahamed2004@gmail.com";

export function observeAdminAuth(callback) {
  return onAuthStateChanged(auth, (user) => {
    callback(user?.email?.toLowerCase() === ADMIN_EMAIL ? user : null);
  });
}

export async function signInAdmin(email, password) {
  if (email.trim().toLowerCase() !== ADMIN_EMAIL) {
    throw new Error("This account is not authorized to access the admin dashboard.");
  }
  const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);
  if (user.email?.toLowerCase() !== ADMIN_EMAIL) {
    await signOut(auth);
    throw new Error("This account is not authorized to access the admin dashboard.");
  }
  return user;
}

export function signOutAdmin() {
  return signOut(auth);
}

export async function getPropertyCatalog(propertyId, fallbackItems) {
  const snapshot = await withTimeout(getDoc(doc(db, "propertyCatalog", propertyId)), 10000);
  if (!snapshot.exists()) return fallbackItems;
  const items = snapshot.data().items;
  return Array.isArray(items) ? items : fallbackItems;
}

export async function savePropertyCatalog(propertyId, items) {
  await setDoc(doc(db, "propertyCatalog", propertyId), {
    items,
    updatedAt: serverTimestamp(),
  });
}

export async function uploadListingImage(propertyId, file) {
  if (!file.type.startsWith("image/")) {
    throw new Error("Choose an image file.");
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Image must be 10 MB or smaller.");
  }
  const extension = file.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "jpg";
  const imageRef = ref(storage, `propertyCatalog/${propertyId}/${crypto.randomUUID()}.${extension}`);
  await uploadBytes(imageRef, file, { contentType: file.type });
  return getDownloadURL(imageRef);
}

// ─── Auth Helpers ───────────────────────────────────────────────────────────

export async function signUp(email, password, name) {
  // Use Firebase Auth from the NPM SDK
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;
  
  // Set the user's display name (non-blocking)
  updateProfile(user, { displayName: name }).catch(console.error);
  
  // Store user profile in Firestore (non-blocking)
  setDoc(doc(db, "users", user.uid), {
    name: name || "",
    email: user.email || "",
    createdAt: serverTimestamp(),
    lastLogin: serverTimestamp()
  }, { merge: true }).catch(console.error);

  return {
    localId: user.uid,
    email: user.email,
    displayName: name,
    idToken: await user.getIdToken()
  };
}

export async function signIn(email, password) {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  // Update last login in Firestore (non-blocking)
  setDoc(doc(db, "users", user.uid), {
    lastLogin: serverTimestamp()
  }, { merge: true }).catch(console.error);

  return {
    localId: user.uid,
    email: user.email,
    displayName: user.displayName,
    idToken: await user.getIdToken()
  };
}

export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  const user = result.user;

  // Store user profile in Firestore (non-blocking)
  setDoc(doc(db, "users", user.uid), {
    name: user.displayName || "",
    email: user.email || "",
    lastLogin: serverTimestamp()
  }, { merge: true }).catch(console.error);

  return {
    localId: user.uid,
    email: user.email,
    displayName: user.displayName,
    idToken: await user.getIdToken()
  };
}

// ─── Session helpers (localStorage) ─────────────────────────────────────────

export function saveSession(user) {
  localStorage.setItem("cgr_user", JSON.stringify({
    uid: user.localId,
    email: user.email,
    name: user.displayName || user.name || "",
    token: user.idToken,
  }));
}

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem("cgr_user"));
  } catch {
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem("cgr_user");
}

// Helper to timeout a promise to prevent hanging on offline/uninitialized Firestore
function withTimeout(promise, ms = 1500) {
  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error("Timeout")), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timeoutId));
}

export async function createBooking(bookingDetails, maxRooms) {
  const { property, roomTitle, checkin, checkout, rooms } = bookingDetails;
  const requestedRooms = parseInt(rooms);

  let existingBookings = [];
  let dbSuccess = false;

  try {
    // 1. Try fetching existing bookings from Firestore with a short timeout
    const bookingsRef = collection(db, "bookings");
    const q = query(
      bookingsRef,
      where("property", "==", property),
      where("roomTitle", "==", roomTitle)
    );

    const querySnapshot = await withTimeout(getDocs(q), 1500);
    querySnapshot.forEach((doc) => {
      existingBookings.push(doc.data());
    });
    dbSuccess = true;
  } catch (error) {
    console.warn("Firestore not available or timed out, falling back to localStorage:", error);
    // Fallback: load from localStorage
    try {
      const localBookings = JSON.parse(localStorage.getItem("cgr_bookings") || "[]");
      existingBookings = localBookings.filter(
        b => b.property === property && b.roomTitle === roomTitle
      );
    } catch (e) {
      console.error("Local storage read failed:", e);
    }
  }

  // 2. Parse checkin/checkout dates
  const reqIn = new Date(checkin);
  const reqOut = new Date(checkout);

  // Helper to get all dates (nights) between two dates
  const getDatesInRange = (startDate, endDate) => {
    const dates = [];
    let curr = new Date(startDate);
    const end = new Date(endDate);
    while (curr < end) {
      dates.push(curr.toISOString().split('T')[0]);
      curr.setDate(curr.getDate() + 1);
    }
    return dates;
  };

  const requestedNights = getDatesInRange(reqIn, reqOut);

  // 3. Check occupancy for each night
  for (const night of requestedNights) {
    let occupied = 0;
    for (const b of existingBookings) {
      const bIn = new Date(b.checkin);
      const bOut = new Date(b.checkout);
      const bNights = getDatesInRange(bIn, bOut);
      if (bNights.includes(night)) {
        occupied += parseInt(b.rooms || 1);
      }
    }

    if (occupied + requestedRooms > maxRooms) {
      const remaining = maxRooms - occupied;
      return {
        success: false,
        error: remaining > 0 
          ? `Only ${remaining} room${remaining !== 1 ? 's' : ''} of this type is available on ${new Date(night).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}.`
          : `This room type is fully booked on ${new Date(night).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}.`
      };
    }
  }

  // 4. Save confirmed booking
  const newBooking = {
    ...bookingDetails,
    createdAt: new Date().toISOString()
  };

  if (dbSuccess) {
    try {
      const bookingsRef = collection(db, "bookings");
      const newDoc = await withTimeout(addDoc(bookingsRef, newBooking), 1500);
      return { success: true, bookingId: newDoc.id };
    } catch (err) {
      console.error("Failed to write to Firestore or timed out, saving locally:", err);
    }
  }

  // Fallback save to localStorage
  try {
    const localBookings = JSON.parse(localStorage.getItem("cgr_bookings") || "[]");
    newBooking.id = "local_" + Date.now();
    localBookings.push(newBooking);
    localStorage.setItem("cgr_bookings", JSON.stringify(localBookings));
    return { success: true, bookingId: newBooking.id, isLocal: true };
  } catch (e) {
    return { success: false, error: "Failed to store booking data." };
  }
}

export async function getBookings() {
  let dbBookings = [];
  let dbSuccess = false;

  try {
    const bookingsRef = collection(db, "bookings");
    const querySnapshot = await withTimeout(getDocs(bookingsRef), 1500);
    querySnapshot.forEach((doc) => {
      dbBookings.push({ id: doc.id, ...doc.data() });
    });
    dbSuccess = true;
  } catch (error) {
    console.warn("Firestore not available for getBookings, falling back to localStorage:", error);
  }

  // Fetch local bookings
  let localBookings = [];
  try {
    localBookings = JSON.parse(localStorage.getItem("cgr_bookings") || "[]");
  } catch (e) {
    console.error("Local storage read failed in getBookings:", e);
  }

  // Combine both, avoiding duplicates
  const combined = [...dbBookings];
  localBookings.forEach(localB => {
    if (!combined.some(dbB => dbB.id === localB.id || (dbB.name === localB.name && dbB.checkin === localB.checkin && dbB.roomTitle === localB.roomTitle))) {
      combined.push(localB);
    }
  });

  // Sort by checkin date ascending
  return combined.sort((a, b) => new Date(a.checkin) - new Date(b.checkin));
}

export async function cancelBooking(bookingId, isLocal) {
  if (!isLocal && !String(bookingId).startsWith("local_")) {
    try {
      const docRef = doc(db, "bookings", bookingId);
      await withTimeout(deleteDoc(docRef), 1500);
      return { success: true };
    } catch (error) {
      console.error("Failed to delete booking from Firestore:", error);
      return { success: false, error: "Database error. Could not delete booking." };
    }
  }

  // Local cancel
  try {
    const localBookings = JSON.parse(localStorage.getItem("cgr_bookings") || "[]");
    const filtered = localBookings.filter(b => b.id !== bookingId);
    localStorage.setItem("cgr_bookings", JSON.stringify(filtered));
    return { success: true };
  } catch (e) {
    return { success: false, error: "Failed to update local storage." };
  }
}
