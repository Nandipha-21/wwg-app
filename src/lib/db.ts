import { deleteDoc, deleteField } from "firebase/firestore"; // Ensure these are imported at the top
import { collection, addDoc, getDoc, getDocs, query, where, FieldValue ,doc, setDoc, serverTimestamp, Timestamp } from "firebase/firestore";
import { db } from "./firebase";
import { User } from "firebase/auth";

export interface UserProfile {
  id: string;
  phone: string;
  name: string;
  handle: string;
  bio: string;
  avatar: string;
 createdAt: Timestamp | FieldValue; // Changed from unknown to any to avoid generic errors
}

export async function syncUserProfile(firebaseUser: User): Promise<UserProfile> {
  const userRef = doc(db, "users", firebaseUser.uid);
  const userSnap = await getDoc(userRef);

  if (userSnap.exists()) {
    return userSnap.data() as UserProfile;
  }

  const newProfile: UserProfile = {
    id: firebaseUser.uid,
    phone: firebaseUser.phoneNumber || "",
    name: "",
    handle: "",
    bio: "",
    avatar: "",
    createdAt: serverTimestamp(),
  };

  await setDoc(userRef, newProfile);
  return newProfile;
}

export async function updateUserProfile(userId: string, data: Partial<UserProfile>) {
  const userRef = doc(db, "users", userId);
  await setDoc(userRef, data, { merge: true });
}

export interface CreditInput {
  name: string;
  phone: string;
  role: string;
}

export interface Release {
  id: string;
  ownerId: string;
  ownerHandle: string;
  title: string;
  type: string;
  date: string;
  slug: string;
  createdAt: Timestamp;
}

export async function createRelease(
  ownerId: string, 
  ownerHandle: string,
  title: string, 
  type: string, 
  date: string, 
  credits: CreditInput[]
) {
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.floor(Math.random() * 1000);

  const releaseRef = await addDoc(collection(db, "releases"), {
    ownerId,
    ownerHandle,
    title,
    type,
    date,
    slug,
    createdAt: serverTimestamp(),
  });

  const releaseId = releaseRef.id;

  for (const credit of credits) {
    const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    
    await addDoc(collection(db, "credits"), {
      releaseId,
      name: credit.name,
      phone: credit.phone.startsWith("+") ? credit.phone : `+27${credit.phone.substring(1)}`,
      role: credit.role,
      status: "pending",
      token,
      createdAt: serverTimestamp(),
    });
  }

  return { id: releaseId, slug };
}

export async function getUserReleases(userId: string): Promise<Release[]> {
  const q = query(collection(db, "releases"), where("ownerId", "==", userId));
  const querySnapshot = await getDocs(q);
  
  const releases: Release[] = [];
  
  querySnapshot.forEach((doc) => {
    releases.push({ id: doc.id, ...doc.data() } as Release);
  });

  return releases.sort((a, b) => b.createdAt?.toMillis() - a.createdAt?.toMillis());
}

export interface Credit {
  id: string;
  releaseId: string;
  name: string;
  phone: string;
  role: string;
  status: string;
  token: string;
}

export async function getCreditByToken(token: string): Promise<Credit | null> {
  const q = query(collection(db, "credits"), where("token", "==", token));
  const snap = await getDocs(q);
  
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...snap.docs[0].data() } as Credit;
}

export async function getReleaseById(id: string): Promise<Release | null> {
  const docRef = doc(db, "releases", id);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Release;
  }
  return null;
}

export async function updateCreditStatus(creditId: string, status: "confirmed" | "disputed") {
  const creditRef = doc(db, "credits", creditId);
  await setDoc(creditRef, { 
    status, 
    confirmedAt: serverTimestamp() 
  }, { merge: true });
}
// Fetch a user profile by their public handle
export async function getUserByHandle(handle: string): Promise<UserProfile | null> {
  const q = query(collection(db, "users"), where("handle", "==", handle));
  const snap = await getDocs(q);
  
  if (snap.empty) return null;
  return snap.docs[0].data() as UserProfile;
}

// Fetch all CONFIRMED credits for a specific phone number
export async function getUserConfirmedCredits(phone: string) {
  const q = query(
    collection(db, "credits"), 
    where("phone", "==", phone),
    where("status", "==", "confirmed")
  );
  
  const snap = await getDocs(q);
  const credits: Credit[] = [];
  
  snap.forEach((doc) => {
    credits.push({ id: doc.id, ...doc.data() } as Credit);
  });

  return credits;
}
// Delete a release and all its associated credits
export async function deleteReleaseAndCredits(releaseId: string) {
  // 1. Find all credits for this release
  const q = query(collection(db, "credits"), where("releaseId", "==", releaseId));
  const snap = await getDocs(q);
  
  // 2. Delete each credit
  for (const docSnap of snap.docs) {
    await deleteDoc(doc(db, "credits", docSnap.id));
  }
  
  // 3. Delete the release itself
  await deleteDoc(doc(db, "releases", releaseId));
}
// Find all credits by phone number and delete them
export async function deleteCreditsByPhone(phone: string) {
  const q = query(collection(db, "credits"), where("phone", "==", phone));
  const snap = await getDocs(q);
  
  for (const docSnap of snap.docs) {
    await deleteDoc(doc(db, "credits", docSnap.id));
  }
}