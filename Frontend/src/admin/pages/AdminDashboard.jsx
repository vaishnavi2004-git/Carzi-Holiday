import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  MapPin,
  Package,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";

import {
  getHolidayStates,
  getPackagesByState,
} from "../../utils/holidayPackages";

export default function AdminDashboard() {
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadStates = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const stateDocs = await getHolidayStates();

      // Only states that actually have packages
      const statesWithPackages = await Promise.all(
        stateDocs.map(async (state) => {
          try {
            const packages = await getPackagesByState(state.name);

            return {
              ...state,
              packageCount: packages.length,
            };
          } catch (error) {
            console.error(
              `Failed to load packages for ${state.name}`,
              error
            );

            return {
              ...state,
              packageCount: 0,
            };
          }
        })
      );

      setStates(
        statesWithPackages
          .filter((state) => state.packageCount > 0)
          .sort((a, b) =>
            String(a.name || "").localeCompare(String(b.name || ""))
          )
      );
    } catch (error) {
      console.error("Failed to load admin states:", error);
      setError(error.message || "Failed to load holiday states.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadStates();
  }, []);

  return (
    <div className="p-5 md:p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
        <div>
          <p className="text-sm font-semibold text-orange-500">
            ADMINISTRATION
          </p>

          <h1 className="text-3xl font-bold text-slate-900 mt-1">
            Holiday Packages
          </h1>

          <p className="text-slate-500 mt-2">
            Select a state to manage its holiday packages.
          </p>
        </div>

        <button
          onClick={() => loadStates(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />

          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
        </div>
      ) : states.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Package className="mx-auto h-10 w-10 text-slate-300" />

          <h2 className="mt-4 text-lg font-semibold text-slate-800">
            No holiday packages found
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            No state currently contains holiday packages.
          </p>
        </div>
      ) : (
        <>
          {/* Summary */}
          <div className="mb-6 flex items-center gap-2 text-sm text-slate-500">
            <MapPin size={16} />

            <span>
              {states.length} state
              {states.length !== 1 ? "s" : ""} with available packages
            </span>
          </div>

          {/* State Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {states.map((state) => (
              <Link
                key={state.id}
                to={`/admin/holiday-packages/${encodeURIComponent(
                  state.name
                )}`}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                {/* Image */}
                <div className="relative h-40 bg-slate-100 overflow-hidden">
                  {state.bgImage ? (
                    <img
                      src={state.bgImage}
                      alt={state.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <MapPin
                        size={42}
                        className="text-slate-300"
                      />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

                  <div className="absolute bottom-4 left-4">
                    <h2 className="text-xl font-bold text-white">
                      {state.name}
                    </h2>
                  </div>
                </div>

                {/* Card body */}
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                        Holiday Packages
                      </p>

                      <p className="mt-1 text-lg font-bold text-slate-900">
                        {state.packageCount}
                      </p>
                    </div>

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                      <Package size={20} />
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-1 text-sm font-semibold text-orange-600">
                    View Packages

                    <ArrowRight
                      size={16}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}