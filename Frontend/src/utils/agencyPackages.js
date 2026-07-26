import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../config/firebase";

/*
    Get agency package
*/

export const getAgencyPackage = async (agencyId, packageId) => {
  const q = query(
    collection(db, "agencyPackages"),
    where("agencyId", "==", agencyId),
    where("packageId", "==", packageId)
  );

  const snap = await getDocs(q);

  if (snap.empty) return null;

  return {
    id: snap.docs[0].id,
    ...snap.docs[0].data(),
  };
};

/*
    Save package
*/

export const saveAgencyPackage = async (data) => {
  const existing = await getAgencyPackage(
    data.agencyId,
    data.packageId
  );

  if (!existing) {
    await addDoc(collection(db, "agencyPackages"), {
      ...data,
      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    });

    return;
  }

  await updateDoc(doc(db, "agencyPackages", existing.id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

/*
    Submit package
*/

export const submitAgencyPackage = async (
  agencyId,
  packageId
) => {
  const existing = await getAgencyPackage(
    agencyId,
    packageId
  );

  if (!existing) return;

  await updateDoc(doc(db, "agencyPackages", existing.id), {
    approvalStatus: "PENDING",
    submittedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};