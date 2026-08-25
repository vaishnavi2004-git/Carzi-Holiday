import {
  collection,
  getDocs,
  getDoc,
  doc,
  onSnapshot,
} from "firebase/firestore";

import { db } from "../config/firebase";

/* -------------------------------------------------------
   GET ALL STATES
   ------------------------------------------------------- */

export const getHolidayStates = async () => {
  const snap = await getDocs(
    collection(db, "holidayPackages")
  );

  return snap.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
};

/* -------------------------------------------------------
   GET PACKAGES BY STATE
   ------------------------------------------------------- */

export const getPackagesByState = async (state) => {
  const snap = await getDocs(
    collection(
      db,
      "holidayPackages",
      state,
      "packages"
    )
  );

  return snap.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
};

/* -------------------------------------------------------
   GET STATE
   ------------------------------------------------------- */

export const getState = async (stateName) => {
  const stateDoc = await getDoc(
    doc(
      db,
      "holidayPackages",
      stateName
    )
  );

  if (!stateDoc.exists()) {
    return null;
  }

  return {
    id: stateDoc.id,
    ...stateDoc.data(),
  };
};

/* -------------------------------------------------------
   GET ALL HOLIDAY PACKAGES
   ------------------------------------------------------- */

export const getAllHolidayPackages = async () => {
  const states =
    await getHolidayStates();

  const result = [];

  for (const state of states) {
    const packages =
      await getPackagesByState(
        state.name
      );

    packages.forEach((pkg) => {
      result.push({
        ...pkg,
        state: state.name,
        bgImage: state.bgImage,
        vehicles: state.vehicles || [],
      });
    });
  }

  return result;
};

/* -------------------------------------------------------
   REALTIME STATE + PACKAGES
   ------------------------------------------------------- */

export const subscribeToState = (
  stateName,
  onData,
  onError
) => {
  if (!stateName) {
    return () => {};
  }

  const stateRef = doc(
    db,
    "holidayPackages",
    stateName
  );

  const packagesRef = collection(
    db,
    "holidayPackages",
    stateName,
    "packages"
  );

  let stateData = null;
  let packagesData = [];

  let stateLoaded = false;
  let packagesLoaded = false;

  const emitData = () => {
    if (
      !stateLoaded ||
      !packagesLoaded
    ) {
      return;
    }

    onData({
      state: stateData,
      packages: packagesData,
    });
  };

  /* ---------------------------------------------
     STATE LISTENER
     --------------------------------------------- */

  const unsubscribeState =
    onSnapshot(
      stateRef,
      (stateSnapshot) => {
        stateData =
          stateSnapshot.exists()
            ? {
                id: stateSnapshot.id,
                ...stateSnapshot.data(),
              }
            : null;

        stateLoaded = true;

        emitData();
      },
      (error) => {
        console.error(
          "Realtime state listener failed:",
          error
        );

        onError?.(error);
      }
    );

  /* ---------------------------------------------
     PACKAGE LISTENER
     --------------------------------------------- */

  const unsubscribePackages =
    onSnapshot(
      packagesRef,
      (snapshot) => {
        packagesData =
          snapshot.docs.map(
            (packageDoc) => ({
              id: packageDoc.id,
              ...packageDoc.data(),
            })
          );

        packagesLoaded = true;

        emitData();
      },
      (error) => {
        console.error(
          "Realtime package listener failed:",
          error
        );

        onError?.(error);
      }
    );

  return () => {
    unsubscribeState();
    unsubscribePackages();
  };
};