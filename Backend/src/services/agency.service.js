import { firestore, FieldValue } from "./firebase.js";

const HOLIDAY_COLLECTION = "holidayPackages";
const AGENCY_COLLECTION = "agencyPackages";

/**
 * Get all packages for one state and merge
 * with agency-specific data.
 */
export const getAgencyPackages = async (agencyId, stateName) => {
  const stateRef = firestore.collection(HOLIDAY_COLLECTION).doc(stateName);

  const packageSnapshot = await stateRef.collection("packages").get();

  const packages = [];

  for (const doc of packageSnapshot.docs) {
    const pkg = {
      id: doc.id,
      ...doc.data(),
    };

    const agencyDoc = await firestore
      .collection(AGENCY_COLLECTION)
      .doc(agencyId)
      .collection("packages")
      .doc(pkg.id)
      .get();

    pkg.agencyData = agencyDoc.exists
      ? agencyDoc.data()
      : {
          operatingStatus: false,
          approvalStatus: "NOT_SUBMITTED",
          vehicleRates: pkg.rates || [],
        };

    packages.push(pkg);
  }

  return packages;
};

/**
 * Save agency rates
 */
export const saveAgencyPackage = async (
  agencyId,
  packageId,
  data
) => {
  await firestore
    .collection(AGENCY_COLLECTION)
    .doc(agencyId)
    .collection("packages")
    .doc(packageId)
    .set(
      {
        ...data,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

  return true;
};

/**
 * Submit package
 */
export const submitAgencyPackage = async (
  agencyId,
  packageId
) => {
  await firestore
    .collection(AGENCY_COLLECTION)
    .doc(agencyId)
    .collection("packages")
    .doc(packageId)
    .update({
      approvalStatus: "PENDING",
      submittedAt: FieldValue.serverTimestamp(),
    });

  return true;
};
export const getAgencyProfile = async (agencyId) => {
  const doc = await firestore
    .collection("agencies")
    .doc(agencyId)
    .get();

  if (!doc.exists) {
    throw new Error("Agency profile not found");
  }

  return {
    uid: doc.id,
    ...doc.data(),
  };
};
/**
 * Get all available states with package count
 */
export const getPackageCatalog = async (agencyId) => {

  const agencyDoc = await firestore
    .collection("agencies")
    .doc(agencyId)
    .get();

  if (!agencyDoc.exists) {
    throw new Error("Agency not found");
  }

  const operatingStates =
    agencyDoc.data().operatingStates || [];

  const catalog = [];

  for (const state of operatingStates) {

    const stateDoc = await firestore
      .collection(HOLIDAY_COLLECTION)
      .doc(state)
      .get();

    if (!stateDoc.exists) continue;

    const packages = await stateDoc.ref
      .collection("packages")
      .get();

    catalog.push({
      state,
      packageCount: packages.size,
    });

  }

  return catalog;
};