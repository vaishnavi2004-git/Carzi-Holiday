import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Car,
  Edit3,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Save,
  ShieldCheck,
  X,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { adminApi } from "../adminApi";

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

  const [form, setForm] = useState({
    name: "",
    displayName: "",
    arrivalPoint: "",
    duration: "",
    kmLimit: "",
    rates: [],
  });

  const loadPackage = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await adminApi.getHolidayPackage(
        decodedState,
        decodedPackageId
      );

      const packageData = result.package;

      setPkg(packageData);

      setForm({
        name: packageData?.name || "",
        displayName: packageData?.displayName || "",
        arrivalPoint: packageData?.arrivalPoint || "",
        duration: packageData?.duration || "",
        kmLimit: packageData?.kmLimit || "",
        rates: Array.isArray(packageData?.rates)
          ? packageData.rates.map((rate) => ({
              ...rate,
              price: rate.price ?? "",
            }))
          : [],
      });
    } catch (error) {
      console.error("Failed to load holiday package:", error);

      setError(
        error.message || "Failed to load holiday package."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPackage();
  }, [decodedState, decodedPackageId]);

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const updateRate = (index, value) => {
    setForm((current) => {
      const rates = [...current.rates];

      rates[index] = {
        ...rates[index],
        price: value === "" ? "" : Number(value),
      };

      return {
        ...current,
        rates,
      };
    });
  };

  const saveChanges = async () => {
    try {
      setSaving(true);
      setMessage("");
      setError("");

      /*
       * Currently the backend Admin API supports
       * vehicle-rate updates.
       *
       * General package editing will be connected
       * when we add the full package update endpoint.
       */
      const result = await adminApi.updateRates(
        decodedState,
        decodedPackageId,
        form.rates
      );

      setPkg(result.package);

      setForm((current) => ({
        ...current,
        rates: result.package?.rates || [],
      }));

      setEditing(false);

      setMessage(
        "Package changes saved successfully."
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (error) {
      console.error("Failed to save package:", error);

      setError(
        error.message || "Failed to save package changes."
      );
    } finally {
      setSaving(false);
    }
  };

  const cancelEditing = () => {
    if (!pkg) return;

    setForm({
      name: pkg.name || "",
      displayName: pkg.displayName || "",
      arrivalPoint: pkg.arrivalPoint || "",
      duration: pkg.duration || "",
      kmLimit: pkg.kmLimit || "",
      rates: Array.isArray(pkg.rates)
        ? pkg.rates.map((rate) => ({
            ...rate,
            price: rate.price ?? "",
          }))
        : [],
    });

    setEditing(false);
    setMessage("");
    setError("");
  };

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

      {/* HEADER */}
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
                Manage package information and vehicle rates.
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

                  {saving ? "Saving..." : "Save Changes"}
                </button>

              </div>
            )}

          </div>
        </div>
      </div>

      {/* MESSAGES */}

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

      {/* PACKAGE INFORMATION */}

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

      {/* ITINERARY */}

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

      {/* VEHICLE RATES */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-100 px-6 py-5">

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Vehicle Rates
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Rates used by the customer holiday booking page.
              </p>
            </div>

            <div className="rounded-lg bg-orange-50 px-3 py-2 text-xs font-semibold text-orange-600">
              Live customer pricing
            </div>

          </div>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full min-w-[650px] text-sm">

            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-left font-bold text-slate-600">
                  Vehicle
                </th>

                <th className="px-6 py-4 text-left font-bold text-slate-600">
                  Current Rate
                </th>

                {editing && (
                  <th className="px-6 py-4 text-left font-bold text-slate-600">
                    New Rate
                  </th>
                )}
              </tr>
            </thead>

            <tbody>

              {form.rates.length === 0 ? (
                <tr>
                  <td
                    colSpan={editing ? 3 : 2}
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    No vehicle rates found.
                  </td>
                </tr>
              ) : (
                form.rates.map((rate, index) => (
                  <tr
                    key={`${rate.vehicle}-${index}`}
                    className="border-t border-slate-100 hover:bg-slate-50"
                  >

                    <td className="px-6 py-4 font-semibold text-slate-700">
                      {rate.vehicle}
                    </td>

                    <td className="px-6 py-4 font-medium text-slate-600">
                      ₹
                      {Number(
                        rate.price || 0
                      ).toLocaleString("en-IN")}
                    </td>

                    {editing && (
                      <td className="px-6 py-4">

                        <div className="flex max-w-xs items-center gap-2">

                          <span className="font-semibold text-slate-400">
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
                            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-medium outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                          />

                        </div>

                      </td>
                    )}

                  </tr>
                ))
              )}

            </tbody>

          </table>

        </div>
      </section>

      {/* BOTTOM SAVE BAR */}

      {editing && (
        <div className="mt-6 rounded-2xl border border-orange-200 bg-white p-4 shadow-sm">

          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">

            <div>
              <p className="text-sm font-bold text-slate-800">
                Ready to save your changes?
              </p>

              <p className="text-xs text-slate-500 mt-1">
                Updated vehicle rates will be reflected on the customer holiday page.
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
          className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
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
              <p className="text-sm leading-6 text-slate-600">
                {day.description}
              </p>
            )}

            {day.details && (
              <p className="mt-2 text-sm leading-6 text-slate-600">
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