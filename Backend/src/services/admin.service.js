import { FieldValue, firestore, firebaseAdmin } from "./firebase.js";

const HOLIDAY_COLLECTION = "holidayPackages";

const normalizeRate = (rate) => ({
  vehicle: String(rate?.vehicle || "").trim(),
  price: Number(rate?.price),
});

const validateRates = (rates) => {
  if (!Array.isArray(rates)) {
    const error = new Error("rates must be an array");
    error.statusCode = 400;
    throw error;
  }

  const normalized = rates.map(normalizeRate);
  if (normalized.some((rate) => !rate.vehicle || !Number.isFinite(rate.price) || rate.price < 0)) {
    const error = new Error("Each rate must contain a vehicle and a valid non-negative price");
    error.statusCode = 400;
    throw error;
  }

  const vehicles = normalized.map((rate) => rate.vehicle);
  if (new Set(vehicles).size !== vehicles.length) {
    const error = new Error("Duplicate vehicle rates are not allowed");
    error.statusCode = 400;
    throw error;
  }

  return normalized;
};

export const getAdminProfile = async (uid) => {
  const userRecord = await firebaseAdmin.auth().getUser(uid);
  const userDoc = await firestore.collection("users").doc(uid).get();
  const data = userDoc.exists ? userDoc.data() : {};

  return {
    uid: userRecord.uid,
    email: userRecord.email || data.email || "",
    displayName: userRecord.displayName || data.displayName || "Admin",
    role: "admin",
  };
};

export const listHolidayPackagesForAdmin = async () => {
  const snapshot = await firestore.collectionGroup("packages").get();

  const stateIds = [...new Set(snapshot.docs.map((item) => item.ref.parent.parent?.id).filter(Boolean))];
  const stateDocs = await Promise.all(
    stateIds.map((stateId) => firestore.collection(HOLIDAY_COLLECTION).doc(stateId).get())
  );

  const stateMap = new Map(
    stateDocs
      .filter((doc) => doc.exists)
      .map((doc) => [doc.id, doc.data()])
  );

  return snapshot.docs
    .map((doc) => {
      const stateId = doc.ref.parent.parent?.id || "";
      const stateData = stateMap.get(stateId) || {};
      return {
        id: doc.id,
        state: stateId,
        stateName: stateData.name || stateId,
        stateBgImage: stateData.bgImage || "",
        ...doc.data(),
      };
    })
    .sort((a, b) => `${a.stateName}-${a.name}`.localeCompare(`${b.stateName}-${b.name}`));
};

export const getHolidayPackageForAdmin = async (state, packageId) => {
  const ref = firestore.collection(HOLIDAY_COLLECTION).doc(state).collection("packages").doc(packageId);
  const snap = await ref.get();
  if (!snap.exists) return null;

  const stateSnap = await firestore.collection(HOLIDAY_COLLECTION).doc(state).get();
  const stateData = stateSnap.exists ? stateSnap.data() : {};

  return {
    id: snap.id,
    state,
    stateName: stateData.name || state,
    stateBgImage: stateData.bgImage || "",
    ...snap.data(),
  };
};

export const updateHolidayPackageRates = async (state, packageId, rates) => {
  const normalizedRates = validateRates(rates);
  const ref = firestore.collection(HOLIDAY_COLLECTION).doc(state).collection("packages").doc(packageId);
  const snap = await ref.get();

  if (!snap.exists) {
    const error = new Error("Holiday package not found");
    error.statusCode = 404;
    throw error;
  }

  await ref.update({
    rates: normalizedRates,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return getHolidayPackageForAdmin(state, packageId);
};
