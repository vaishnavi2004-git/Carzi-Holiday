import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Car,
  Edit3,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import {
  doc,
  getDoc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";

import { adminApi } from "../adminApi";
import { db } from "../../config/firebase";

const HOLIDAY_COLLECTION = "holidayPackages";
const STATE_VEHICLES_FIELD = "holidayVehicles";

const normalizeVehicleNames = (vehicles) => {
  if (!Array.isArray(vehicles)) return [];

  const result = [];
  const seen = new Set();

  vehicles.forEach((vehicle) => {
    const name = String(vehicle || "").trim();
    if (!name) return;

    const key = name.toLowerCase();
    if (seen.has(key)) return;

    seen.add(key);
    result.push(name);
  });

  return result;
};

const getPackageRatesForVehicles = (vehicles, rates) => {
  const safeRates = Array.isArray(rates) ? rates : [];
  const rateMap = new Map();

  safeRates.forEach((rate) => {
    const name = String(rate?.vehicle || "").trim();
    if (!name) return;

    rateMap.set(name.toLowerCase(), {
      vehicle: name,
      price: rate?.price ?? "",
    });
  });

  return normalizeVehicleNames(vehicles).map((vehicle) => {
    const existing = rateMap.get(vehicle.toLowerCase());

    return {
      vehicle,
      price: existing?.price ?? "",
    };
  });
};

export default function AdminPackageDetails() {
  const { state, packageId } = useParams();
  const navigate = useNavigate();

  const decodedState = decodeURIComponent(state || "");
  const decodedPackageId = decodeURIComponent(packageId || "");

  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  /*
   * IMPORTANT:
   *
   * Vehicle names are configured ONCE at state level.
   *
   * Firestore:
   * holidayPackages/{stateId}
   *
   * {
   *   holidayVehicles: [
   *     "A/C Swift Dzire / Etios",
   *     "Innova Crysta",
   *     "SUV(ertiga)"
   *   ]
   * }
   *
   * Individual package documents only store prices:
   *
   * packages/{packageId}
   *
   * {
   *   rates: [
   *     { vehicle: "A/C Swift Dzire / Etios", price: 37000 },
   *     { vehicle: "Innova Crysta", price: "" }
   *   ]
   * }
   *
   * Therefore all packages in one state automatically use the
   * same vehicle columns, while every package keeps its own rates.
   */
  const [stateVehicles, setStateVehicles] = useState([]);

  const [form, setForm] = useState({
    name: "",
    displayName: "",
    arrivalPoint: "",
    duration: "",
    kmLimit: "",
    rates: [],
  });

  const stateRef = doc(
    db,
    HOLIDAY_COLLECTION,
    decodedState
  );

  /*
   * Build the package rate rows from the common state vehicle list.
   * Legacy package rates are only used as a fallback when the state
   * has not been configured yet.
   */
  const buildRatesFromStateVehicles = (
    vehicles,
    packageRates
  ) => {
    return getPackageRatesForVehicles(
      vehicles,
      packageRates
    );
  };

  /* ---------------------------------------
     LOAD PACKAGE + STATE VEHICLES
  ---------------------------------------- */

  const loadPackage = async () => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      const result = await adminApi.getHolidayPackage(
        decodedState,
        decodedPackageId
      );

      const packageData = result.package;

      if (!packageData) {
        throw new Error("Holiday package not found.");
      }

      const stateSnapshot = await getDoc(stateRef);
      const stateData = stateSnapshot.exists()
        ? stateSnapshot.data()
        : {};

      /*
       * New system:
       *   state.holidayVehicles
       *
       * Legacy fallback:
       *   package.stateVehicles
       *   package.rates vehicle names
       */
      const configuredVehicles =
        normalizeVehicleNames(
          stateData?.[STATE_VEHICLES_FIELD]
        );

      const legacyVehicles =
        normalizeVehicleNames(
          packageData?.stateVehicles
        );

      const packageVehicles =
        normalizeVehicleNames(
          (packageData?.rates || []).map(
            (rate) => rate?.vehicle
          )
        );

      const vehicles =
        configuredVehicles.length > 0
          ? configuredVehicles
          : legacyVehicles.length > 0
            ? legacyVehicles
            : packageVehicles;

      setStateVehicles(vehicles);

      setPkg({
        ...packageData,
        stateVehicles: vehicles,
      });

      setForm({
        name: packageData?.name || "",
        displayName: packageData?.displayName || "",
        arrivalPoint: packageData?.arrivalPoint || "",
        duration: packageData?.duration || "",
        kmLimit: packageData?.kmLimit || "",
        rates: buildRatesFromStateVehicles(
          vehicles,
          packageData?.rates
        ),
      });
    } catch (loadError) {
      console.error(
        "Failed to load holiday package:",
        loadError
      );

      setError(
        loadError.message ||
          "Failed to load holiday package."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPackage();
  }, [decodedState, decodedPackageId]);

  /* ---------------------------------------
     FORM HELPERS
  ---------------------------------------- */

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  /* ---------------------------------------
     COMMON STATE VEHICLES
  ---------------------------------------- */

  const updateStateVehicle = (index, value) => {
    setStateVehicles((currentVehicles) => {
      const oldName = currentVehicles[index] || "";
      const nextVehicles = [...currentVehicles];

      nextVehicles[index] = value;

      const normalized = normalizeVehicleNames(
        nextVehicles
      );

      /*
       * Keep the current package price attached to the
       * renamed vehicle.
       */
      setForm((currentForm) => {
        const oldRate = currentForm.rates.find(
          (rate) =>
            String(rate?.vehicle || "")
              .trim()
              .toLowerCase() ===
            oldName.trim().toLowerCase()
        );

        const nextRates = normalized.map((vehicle) => {
          if (
            oldRate &&
            vehicle.trim().toLowerCase() ===
              String(value || "")
                .trim()
                .toLowerCase()
          ) {
            return {
              vehicle,
              price: oldRate.price ?? "",
            };
          }

          const existing = currentForm.rates.find(
            (rate) =>
              String(rate?.vehicle || "")
                .trim()
                .toLowerCase() ===
              vehicle.trim().toLowerCase()
          );

          return {
            vehicle,
            price: existing?.price ?? "",
          };
        });

        return {
          ...currentForm,
          rates: nextRates,
        };
      });

      return normalized;
    });
  };

  const addStateVehicle = () => {
    setStateVehicles((currentVehicles) => [
      ...currentVehicles,
      "",
    ]);

    setForm((current) => ({
      ...current,
      rates: [
        ...current.rates,
        {
          vehicle: "",
          price: "",
        },
      ],
    }));
  };

  const removeStateVehicle = (index) => {
    setStateVehicles((currentVehicles) =>
      currentVehicles.filter(
        (_, vehicleIndex) => vehicleIndex !== index
      )
    );

    setForm((current) => ({
      ...current,
      rates: current.rates.filter(
        (_, rateIndex) => rateIndex !== index
      ),
    }));
  };

  /* ---------------------------------------
     UPDATE PACKAGE RATE ONLY
  ---------------------------------------- */

  const updateRate = (index, value) => {
    setForm((current) => {
      const rates = [...current.rates];

      rates[index] = {
        ...rates[index],
        price:
          value === "" ? "" : Number(value),
      };

      return {
        ...current,
        rates,
      };
    });
  };

  /* ---------------------------------------
     SAVE CHANGES
  ---------------------------------------- */

  const saveChanges = async () => {
    try {
      setSaving(true);
      setMessage("");
      setError("");

      const cleanedVehicles =
        normalizeVehicleNames(stateVehicles);

      if (cleanedVehicles.length === 0) {
        setError(
          "Please configure at least one vehicle for this state."
        );
        setSaving(false);
        return;
      }

      if (
        cleanedVehicles.length !==
        stateVehicles.filter(
          (vehicle) =>
            String(vehicle || "").trim()
        ).length
      ) {
        setError(
          "Vehicle names must be unique. Please remove duplicate vehicle names."
        );
        setSaving(false);
        return;
      }

      /*
       * Package rates are built ONLY from the common state
       * vehicle list. This removes old/extra vehicle rows
       * from the package being edited.
       */
      const cleanedRates = cleanedVehicles.map(
        (vehicle) => {
          const rate = form.rates.find(
            (item) =>
              String(item?.vehicle || "")
                .trim()
                .toLowerCase() ===
              vehicle.toLowerCase()
          );

          const price =
            rate?.price === "" ||
            rate?.price === null ||
            rate?.price === undefined
              ? ""
              : Number(rate.price);

          if (
            price !== "" &&
            (!Number.isFinite(price) || price < 0)
          ) {
            throw new Error(
              `Invalid rate for "${vehicle}". Enter a valid non-negative number or leave it blank.`
            );
          }

          return {
            vehicle,
            price,
          };
        }
      );

      /*
       * 1. Save common vehicle names on the STATE document.
       *
       * This is what makes every package in this state
       * use the same vehicle columns.
       */
      await updateDoc(stateRef, {
        [STATE_VEHICLES_FIELD]: cleanedVehicles,
        updatedAt: serverTimestamp(),
      });

      /*
       * 2. Save only THIS package's prices.
       *
       * Other packages keep their own prices.
       * They will automatically use the same state vehicle
       * columns on the customer holiday page.
       */
      const result = await adminApi.updateRates(
        decodedState,
        decodedPackageId,
        cleanedRates
      );

      const updatedPackage = result.package;

      setStateVehicles(cleanedVehicles);

      setPkg({
        ...updatedPackage,
        stateVehicles: cleanedVehicles,
      });

      setForm((current) => ({
        ...current,
        rates: buildRatesFromStateVehicles(
          cleanedVehicles,
          updatedPackage?.rates
        ),
      }));

      setEditing(false);

      setMessage(
        "State vehicle configuration and package rates updated successfully."
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (saveError) {
      console.error(
        "Failed to save package:",
        saveError
      );

      setError(
        saveError.message ||
          "Failed to save package changes."
      );
    } finally {
      setSaving(false);
    }
  };

  /* ---------------------------------------
     CANCEL EDITING
  ---------------------------------------- */

  const cancelEditing = () => {
    if (!pkg) return;

    const vehicles = normalizeVehicleNames(
      pkg.stateVehicles
    );

    setStateVehicles(vehicles);

    setForm({
      name: pkg.name || "",
      displayName: pkg.displayName || "",
      arrivalPoint: pkg.arrivalPoint || "",
      duration: pkg.duration || "",
      kmLimit: pkg.kmLimit || "",
      rates: buildRatesFromStateVehicles(
        vehicles,
        pkg.rates
      ),
    });

    setEditing(false);
    setMessage("");
    setError("");
  };

  /* ---------------------------------------
     LOADING
  ---------------------------------------- */

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-slate-100">
        <div className="text-center">
          <Loader2 className="mx-auto h-9 w-9 animate-spin text-orange-500" />
          <p className="mt-3 text-sm text-slate-500">
            Loading package...
          </p>
        </div>
      </div>
    );
  }

  /* ---------------------------------------
     ERROR
  ---------------------------------------- */

  if (error && !pkg) {
    return (
      <div className="min-h-screen bg-slate-100 p-5 md:p-8">
        <button
          onClick={() =>
            navigate(
              `/admin/holiday-packages/${encodeURIComponent(
                decodedState
              )}`
            )
          }
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-orange-600"
        >
          <ArrowLeft size={16} />
          Back to {decodedState}
        </button>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error}
        </div>
      </div>
    );
  }

  const image =
    pkg?.image ||
    pkg?.bgImage ||
    pkg?.images?.[0];

  return (
    <div className="min-h-screen bg-slate-100 p-5 md:p-8">

      {/* ================= HEADER ================= */}

      <div className="mb-7">
        <button
          onClick={() =>
            navigate(
              `/admin/holiday-packages/${encodeURIComponent(
                decodedState
              )}`
            )
          }
          className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-orange-600"
        >
          <ArrowLeft size={16} />
          Back to {decodedState}
        </button>

        <div className="rounded-2xl bg-slate-950 p-6 md:p-7 shadow-sm">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

            <div>
              <div className="flex items-center gap-2 text-orange-500">
                <ShieldCheck size={18} />
                <p className="text-sm font-bold tracking-wide">
                  PACKAGE MANAGEMENT
                </p>
              </div>

              <h1 className="mt-2 text-2xl md:text-3xl font-bold text-white">
                {pkg?.displayName || pkg?.name}
              </h1>

              <p className="mt-2 text-sm text-slate-400">
                Manage package information and state-level vehicle pricing.
              </p>
            </div>

            {!editing ? (
              <button
                onClick={() => {
                  setEditing(true);
                  setMessage("");
                  setError("");
                }}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
              >
                <Edit3 size={17} />
                Edit Package
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={cancelEditing}
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20 disabled:opacity-50"
                >
                  <X size={16} />
                  Cancel
                </button>

                <button
                  onClick={saveChanges}
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2
                      size={17}
                      className="animate-spin"
                    />
                  ) : (
                    <Save size={17} />
                  )}

                  {saving
                    ? "Saving..."
                    : "Save Changes"}
                </button>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* ================= MESSAGES ================= */}

      {message && (
        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* ================= PACKAGE INFORMATION ================= */}

      <section className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="text-lg font-bold text-slate-900">
            Package Information
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Basic information about this holiday package.
          </p>
        </div>

        <div className="p-6">
          {image ? (
            <div className="mb-6 overflow-hidden rounded-xl">
              <img
                src={image}
                alt={pkg?.displayName || pkg?.name}
                className="h-64 w-full object-cover"
              />
            </div>
          ) : (
            <div className="mb-6 flex h-48 items-center justify-center rounded-xl bg-slate-100">
              <ImageIcon
                size={40}
                className="text-slate-300"
              />
            </div>
          )}

          <div className="grid gap-5 md:grid-cols-2">
            <InfoField
              label="Package Name"
              value={form.name}
              editing={editing}
              onChange={(value) =>
                updateField("name", value)
              }
            />

            <InfoField
              label="Display Name"
              value={form.displayName}
              editing={editing}
              onChange={(value) =>
                updateField("displayName", value)
              }
            />

            <InfoField
              label="Arrival Point"
              value={form.arrivalPoint}
              editing={editing}
              icon={<MapPin size={15} />}
              onChange={(value) =>
                updateField("arrivalPoint", value)
              }
            />

            <InfoField
              label="Duration"
              value={form.duration}
              editing={editing}
              icon={<CalendarDays size={15} />}
              onChange={(value) =>
                updateField("duration", value)
              }
            />

            <InfoField
              label="KM Limit"
              value={form.kmLimit}
              editing={editing}
              icon={<Car size={15} />}
              onChange={(value) =>
                updateField("kmLimit", value)
              }
            />

            <InfoField
              label="State"
              value={decodedState}
              editing={false}
            />
          </div>
        </div>
      </section>

      {/* ================= ITINERARY ================= */}

      <section className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="text-lg font-bold text-slate-900">
            Itinerary
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Package itinerary and travel details.
          </p>
        </div>

        <div className="p-6">
          {renderItinerary(pkg)}
        </div>
      </section>

      {/* ================= STATE VEHICLE CONFIGURATION ================= */}

      <section className="mb-6 overflow-hidden rounded-2xl border border-orange-200 bg-white shadow-sm">
        <div className="border-b border-orange-100 bg-orange-50/60 px-6 py-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                State Vehicle Configuration
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Configure vehicle names once for{" "}
                <span className="font-semibold text-orange-600">
                  {decodedState}
                </span>
                . Every package in this state will use these same vehicle columns.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-white px-3 py-2 text-xs font-semibold text-orange-600 border border-orange-200">
                Common for all {decodedState} packages
              </div>

              {editing && (
                <button
                  type="button"
                  onClick={addStateVehicle}
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-bold text-orange-600 transition hover:bg-slate-800 border border-orange-200"
                >
                  <Plus size={17} />
                  Add New Vehicle
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="p-6">
          {stateVehicles.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
              <Car
                size={34}
                className="mx-auto text-slate-300"
              />

              <p className="mt-3 font-semibold text-slate-600">
                No common vehicles configured
              </p>

              {editing && (
                <button
                  type="button"
                  onClick={addStateVehicle}
                  className="mt-3 text-sm font-bold text-orange-500 hover:text-orange-600"
                >
                  + Add first vehicle
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {stateVehicles.map(
                (vehicle, index) => (
                  <div
                    key={`state-vehicle-${index}`}
                    className="flex flex-col gap-3 sm:flex-row sm:items-center"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-xs font-bold text-orange-600">
                      {index + 1}
                    </div>

                    {editing ? (
                      <input
                        type="text"
                        value={vehicle}
                        onChange={(e) =>
                          updateStateVehicle(
                            index,
                            e.target.value
                          )
                        }
                        placeholder="Enter common vehicle name"
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-medium text-slate-800 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                      />
                    ) : (
                      <div className="flex-1 rounded-lg bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-700">
                        {vehicle || "Unnamed vehicle"}
                      </div>
                    )}

                    {editing && (
                      <button
                        type="button"
                        onClick={() =>
                          removeStateVehicle(index)
                        }
                        disabled={saving}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                      >
                        <Trash2 size={16} />
                        Remove
                      </button>
                    )}
                  </div>
                )
              )}
            </div>
          )}

          {editing && (
            <button
              type="button"
              onClick={addStateVehicle}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800"
            >
              <Plus size={17} />
              Add Vehicle
            </button>
          )}

          <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-xs leading-5 text-blue-700">
            <strong>How this works:</strong> Add the vehicle names here only once.
            The same names will appear for every package in {decodedState}.
            Rates below remain package-specific.
          </div>
        </div>
      </section>

      {/* ================= VEHICLE RATES ================= */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Vehicle Rates
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Enter prices for this package only. Vehicle names come from the state configuration above.
              </p>
            </div>

            <div className="rounded-lg bg-orange-50 px-3 py-2 text-xs font-semibold text-orange-600">
              Package-specific pricing
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-left font-bold text-slate-600">
                  #
                </th>

                <th className="px-6 py-4 text-left font-bold text-slate-600">
                  Vehicle
                </th>

                <th className="px-6 py-4 text-left font-bold text-slate-600">
                  Rate
                </th>
              </tr>
            </thead>

            <tbody>
              {form.rates.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="px-6 py-12 text-center"
                  >
                    <div className="flex flex-col items-center">
                      <Car
                        size={35}
                        className="text-slate-300"
                      />

                      <p className="mt-3 font-semibold text-slate-600">
                        No state vehicles configured
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Add vehicles in the State Vehicle Configuration section above.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                form.rates.map((rate, index) => (
                  <tr
                    key={`vehicle-rate-${index}`}
                    className="border-t border-slate-100 transition hover:bg-slate-50"
                  >
                    <td className="w-16 px-6 py-4">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-xs font-bold text-orange-600">
                        {index + 1}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-700">
                        {rate.vehicle || "Unnamed vehicle"}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      {editing ? (
                        <div className="flex max-w-xs items-center">
                          <span className="flex h-[43px] items-center rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 px-3 font-semibold text-slate-500">
                            ₹
                          </span>

                          <input
                            type="number"
                            min="0"
                            value={rate.price ?? ""}
                            onChange={(e) =>
                              updateRate(
                                index,
                                e.target.value
                              )
                            }
                            placeholder="Leave blank if unavailable"
                            className="h-[43px] w-full rounded-r-lg border border-slate-300 px-3 font-medium text-slate-800 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                          />
                        </div>
                      ) : (
                        <div className="font-semibold text-slate-700">
                          {rate.price === "" ||
                          rate.price === null ||
                          rate.price === undefined ? (
                            <span className="font-medium text-slate-300">
                              —
                            </span>
                          ) : (
                            <>
                              ₹
                              {Number(
                                rate.price
                              ).toLocaleString(
                                "en-IN"
                              )}
                            </>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {editing && form.rates.length > 0 && (
          <div className="border-t border-slate-100 bg-slate-50 px-6 py-4">
            <div className="text-xs text-slate-500">
              <span className="font-semibold text-slate-700">
                {form.rates.length}
              </span>{" "}
              common vehicle
              {form.rates.length !== 1
                ? "s"
                : ""}{" "}
              configured for {decodedState}.
              <span className="ml-1">
                Rates are saved only for this package.
              </span>
            </div>
          </div>
        )}
      </section>

      {/* ================= BOTTOM SAVE BAR ================= */}

      {editing && (
        <div className="mt-6 rounded-2xl border border-orange-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-bold text-slate-800">
                Ready to save your changes?
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Vehicle names are saved once for the state. The rates are saved only for this package.
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={cancelEditing}
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <X size={16} />
                Cancel
              </button>

              <button
                onClick={saveChanges}
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-6 py-2.5 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60"
              >
                {saving ? (
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Save size={17} />
                )}

                {saving
                  ? "Saving..."
                  : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------
   INFORMATION FIELD
---------------------------------------- */

function InfoField({
  label,
  value,
  editing,
  onChange,
  icon,
}) {
  return (
    <div>

      <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-400">

        {icon}

        {label}

      </label>

      {editing ? (

        <input
          value={value || ""}
          onChange={(e) =>
            onChange(e.target.value)
          }
          className="
            w-full
            rounded-lg
            border
            border-slate-300
            px-3
            py-2.5
            text-sm
            text-slate-800
            outline-none
            focus:border-orange-500
            focus:ring-2
            focus:ring-orange-500/20
          "
        />

      ) : (

        <div className="rounded-lg bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800">
          {value || "Not specified"}
        </div>

      )}

    </div>
  );
}


/* ---------------------------------------
   ITINERARY
---------------------------------------- */

function renderItinerary(pkg) {
  const itinerary =
    pkg?.itinerary ||
    pkg?.days ||
    pkg?.dayWiseItinerary;

  if (!itinerary) {
    return (
      <div className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
        No itinerary information available.
      </div>
    );
  }

  if (Array.isArray(itinerary)) {
    return (
      <div className="space-y-4">

        {itinerary.map((day, index) => (

          <div
            key={index}
            className="rounded-xl border border-slate-200 bg-slate-50/50 p-5"
          >

            <div className="mb-3 flex items-center gap-3">

              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-100 text-sm font-bold text-orange-600">
                {index + 1}
              </div>

              <h3 className="font-bold text-slate-900">
                {day.day ||
                  day.title ||
                  `Day ${index + 1}`}
              </h3>

            </div>

            {day.description && (
              <p className="text-sm leading-6 text-slate-600 whitespace-pre-line">
                {day.description}
              </p>
            )}

            {day.details && (
              <p className="mt-2 text-sm leading-6 text-slate-600 whitespace-pre-line">
                {day.details}
              </p>
            )}

            {Array.isArray(day.activities) && (

              <ul className="mt-3 space-y-2 pl-5 text-sm text-slate-600 list-disc">

                {day.activities.map(
                  (activity, activityIndex) => (

                    <li key={activityIndex}>

                      {typeof activity === "string"
                        ? activity
                        : activity?.description ||
                          activity?.name ||
                          JSON.stringify(activity)}

                    </li>

                  )
                )}

              </ul>

            )}

            {Array.isArray(day.images) &&
              day.images.length > 0 && (

                <div className="mt-5 grid gap-4 sm:grid-cols-2">

                  {day.images.map(
                    (image, imageIndex) => (

                      <img
                        key={imageIndex}
                        src={image}
                        alt=""
                        className="max-h-72 w-full rounded-xl object-contain border border-slate-200 bg-white"
                      />

                    )
                  )}

                </div>

              )}

          </div>

        ))}

      </div>
    );
  }

  if (typeof itinerary === "string") {
    return (
      <div className="rounded-xl bg-slate-50 p-5 whitespace-pre-line text-sm leading-7 text-slate-600">
        {itinerary}
      </div>
    );
  }

  return (
    <pre className="overflow-x-auto rounded-xl bg-slate-50 p-5 text-xs text-slate-600">
      {JSON.stringify(itinerary, null, 2)}
    </pre>
  );
}