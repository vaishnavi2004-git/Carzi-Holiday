import { FieldValue, firestore, firebaseAdmin } from "./firebase.js";

const HOLIDAY_COLLECTION = "holidayPackages";

const deriveStateVehiclesFromPackages = async (stateRef) => {
  const snapshot = await stateRef.collection("packages").get();
  const vehicleMap = new Map();

  snapshot.docs.forEach((packageDoc) => {
    const rates = Array.isArray(packageDoc.data()?.rates)
      ? packageDoc.data().rates
      : [];

    rates.forEach((rate) => {
      const name = String(rate?.vehicle || "").trim();
      if (!name) return;

      const key = name.toLowerCase();
      if (!vehicleMap.has(key)) {
        vehicleMap.set(key, name);
      }
    });
  });

  return [...vehicleMap.values()];
};

/* -------------------------------------------------------
   NORMALIZE RATE

   Blank rates are allowed.
   Example:
   { vehicle: "Crysta", price: "" }
   ------------------------------------------------------- */

const normalizeRate = (rate) => ({
  vehicle: String(rate?.vehicle || "").trim(),
  price:
    rate?.price === "" ||
    rate?.price === null ||
    rate?.price === undefined
      ? ""
      : Number(rate.price),
});

/* -------------------------------------------------------
   VALIDATE RATES
   ------------------------------------------------------- */

const validateRates = (rates) => {
  if (!Array.isArray(rates)) {
    const error = new Error("rates must be an array");
    error.statusCode = 400;
    throw error;
  }

  const normalized = rates.map(normalizeRate);

  const invalidRate = normalized.some((rate) => {
    // Vehicle name is mandatory
    if (!rate.vehicle) {
      return true;
    }

    // Blank price is allowed
    if (rate.price === "") {
      return false;
    }

    // Entered price must be valid
    return !Number.isFinite(rate.price) || rate.price < 0;
  });

  if (invalidRate) {
    const error = new Error(
      "Each vehicle must have a name, and any entered rate must be a valid non-negative number"
    );

    error.statusCode = 400;
    throw error;
  }

  // Case-insensitive duplicate vehicle validation
  const vehicles = normalized.map((rate) =>
    rate.vehicle.toLowerCase()
  );

  if (new Set(vehicles).size !== vehicles.length) {
    const error = new Error(
      "Duplicate vehicle rates are not allowed"
    );

    error.statusCode = 400;
    throw error;
  }

  return normalized;
};

/* -------------------------------------------------------
   ADMIN PROFILE
   ------------------------------------------------------- */

export const getAdminProfile = async (uid) => {
  const userRecord = await firebaseAdmin.auth().getUser(uid);

  const userDoc = await firestore
    .collection("users")
    .doc(uid)
    .get();

  const data = userDoc.exists ? userDoc.data() : {};

  return {
    uid: userRecord.uid,
    email: userRecord.email || data.email || "",
    displayName:
      userRecord.displayName ||
      data.displayName ||
      "Admin",
    role: "admin",
  };
};

/* -------------------------------------------------------
   LIST ALL HOLIDAY PACKAGES FOR ADMIN
   ------------------------------------------------------- */

export const listHolidayPackagesForAdmin = async () => {
  const snapshot = await firestore
    .collectionGroup("packages")
    .get();

  const stateIds = [
    ...new Set(
      snapshot.docs
        .map(
          (item) =>
            item.ref.parent.parent?.id
        )
        .filter(Boolean)
    ),
  ];

  const stateDocs = await Promise.all(
    stateIds.map((stateId) =>
      firestore
        .collection(HOLIDAY_COLLECTION)
        .doc(stateId)
        .get()
    )
  );

  const stateMap = new Map(
    stateDocs
      .filter((doc) => doc.exists)
      .map((doc) => [
        doc.id,
        doc.data(),
      ])
  );

  return snapshot.docs
    .map((doc) => {
      const stateId =
        doc.ref.parent.parent?.id || "";

      const stateData =
        stateMap.get(stateId) || {};

      return {
        id: doc.id,
        state: stateId,

        stateName:
          stateData.name || stateId,

        stateBgImage:
          stateData.bgImage || "",

        stateVehicles:
          Array.isArray(stateData.vehicles)
            ? stateData.vehicles
            : [],

        ...doc.data(),
      };
    })
    .sort((a, b) =>
      `${a.stateName}-${a.name}`.localeCompare(
        `${b.stateName}-${b.name}`
      )
    );
};

/* -------------------------------------------------------
   GET ONE PACKAGE
   ------------------------------------------------------- */

export const getHolidayPackageForAdmin = async (
  state,
  packageId
) => {
  const ref = firestore
    .collection(HOLIDAY_COLLECTION)
    .doc(state)
    .collection("packages")
    .doc(packageId);

  const snap = await ref.get();

  if (!snap.exists) {
    return null;
  }

  const stateSnap = await firestore
    .collection(HOLIDAY_COLLECTION)
    .doc(state)
    .get();

  const stateData = stateSnap.exists
    ? stateSnap.data()
    : {};

  const stateVehicles =
    Array.isArray(stateData.vehicles) &&
    stateData.vehicles.length > 0
      ? stateData.vehicles
      : await deriveStateVehiclesFromPackages(
          firestore
            .collection(HOLIDAY_COLLECTION)
            .doc(state)
        );

  return {
    id: snap.id,

    state,

    stateName:
      stateData.name || state,

    stateBgImage:
      stateData.bgImage || "",

    stateVehicles,

    ...snap.data(),
  };
};

/* -------------------------------------------------------
   UPDATE PACKAGE RATES

   IMPORTANT:

   - Package rates remain package-specific.
   - Vehicle columns are stored on the STATE.
   - If a new vehicle is added to any package,
     it becomes available for that state.
   - If a vehicle is removed from one package but still
     exists in another package, it stays in the state list.
   - If a vehicle is removed from every package,
     it disappears from the state list.
   ------------------------------------------------------- */

export const updateHolidayPackageRates = async (
  state,
  packageId,
  rates
) => {
  const normalizedRates = validateRates(rates);

  const stateRef = firestore
    .collection(HOLIDAY_COLLECTION)
    .doc(state);

  const packageRef = stateRef
    .collection("packages")
    .doc(packageId);

  await firestore.runTransaction(async (transaction) => {
    /* ---------------------------------------------
       Read package
       --------------------------------------------- */

    const packageSnap =
      await transaction.get(packageRef);

    if (!packageSnap.exists) {
      const error = new Error(
        "Holiday package not found"
      );

      error.statusCode = 404;

      throw error;
    }

    /* ---------------------------------------------
       Read state
       --------------------------------------------- */

    const stateSnap =
      await transaction.get(stateRef);

    const stateData = stateSnap.exists
      ? stateSnap.data()
      : {};

    /* ---------------------------------------------
       Read all packages for this state
       --------------------------------------------- */

    const packagesSnapshot =
      await stateRef
        .collection("packages")
        .get();

    /* ---------------------------------------------
       Build state-wide vehicle list
       --------------------------------------------- */

    const existingVehicles = Array.isArray(
      stateData.vehicles
    )
      ? stateData.vehicles
      : [];

    const vehicleMap = new Map();

    /* Preserve existing vehicle order */
    existingVehicles.forEach((vehicle) => {
      const name = String(vehicle || "").trim();

      if (!name) return;

      const normalizedName =
        name.toLowerCase();

      if (!vehicleMap.has(normalizedName)) {
        vehicleMap.set(
          normalizedName,
          name
        );
      }
    });

    /* Add vehicles from every package */
    packagesSnapshot.docs.forEach(
      (packageDoc) => {
        const packageRates =
          Array.isArray(
            packageDoc.data()?.rates
          )
            ? packageDoc.data().rates
            : [];

        packageRates.forEach((rate) => {
          const name = String(
            rate?.vehicle || ""
          ).trim();

          if (!name) return;

          const normalizedName =
            name.toLowerCase();

          if (!vehicleMap.has(normalizedName)) {
            vehicleMap.set(
              normalizedName,
              name
            );
          }
        });
      }
    );

    /* Add vehicles from the newly edited package */
    normalizedRates.forEach((rate) => {
      const name = rate.vehicle.trim();

      if (!name) return;

      const normalizedName =
        name.toLowerCase();

      if (!vehicleMap.has(normalizedName)) {
        vehicleMap.set(
          normalizedName,
          name
        );
      }
    });

    /* ---------------------------------------------
       Remove vehicles that no longer exist in ANY
       package.

       We first calculate vehicles actually used.
       --------------------------------------------- */

    const usedVehicles = new Set();

    packagesSnapshot.docs.forEach(
      (packageDoc) => {
        const isEditedPackage =
          packageDoc.id === packageId;

        const packageRates =
          isEditedPackage
            ? normalizedRates
            : Array.isArray(
                packageDoc.data()?.rates
              )
              ? packageDoc.data().rates
              : [];

        packageRates.forEach((rate) => {
          const name = String(
            rate?.vehicle || ""
          ).trim();

          if (name) {
            usedVehicles.add(
              name.toLowerCase()
            );
          }
        });
      }
    );

    const finalVehicles =
      [...vehicleMap.entries()]
        .filter(([normalizedName]) =>
          usedVehicles.has(normalizedName)
        )
        .map(([, originalName]) =>
          originalName
        );

    /* ---------------------------------------------
       Update PACKAGE
       --------------------------------------------- */

    transaction.update(packageRef, {
      rates: normalizedRates,
      updatedAt:
        FieldValue.serverTimestamp(),
    });

    /* ---------------------------------------------
       Update STATE vehicle list
       --------------------------------------------- */

    transaction.set(
      stateRef,
      {
        vehicles: finalVehicles,
        updatedAt:
          FieldValue.serverTimestamp(),
      },
      {
        merge: true,
      }
    );
  });

  return getHolidayPackageForAdmin(
    state,
    packageId
  );
};