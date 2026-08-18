import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Car,
  Loader2,
  Package,
  RefreshCw,
  Search,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { getPackagesByState } from "../../utils/holidayPackages";

export default function AdminHolidayPackages() {
  const { state } = useParams();
  const navigate = useNavigate();

  const decodedState = state
    ? decodeURIComponent(state)
    : "";

  const [packages, setPackages] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const loadPackages = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      if (!decodedState) {
        setPackages([]);
        return;
      }

      const result = await getPackagesByState(decodedState);

      setPackages(result);
    } catch (error) {
      console.error(
        `Failed to load packages for ${decodedState}:`,
        error
      );

      setError(
        error.message ||
          `Failed to load ${decodedState} packages.`
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadPackages();
  }, [decodedState]);

  const filteredPackages = useMemo(() => {
    const q = search.trim().toLowerCase();

    if (!q) return packages;

    return packages.filter((pkg) => {
      const text = `
        ${pkg.name || ""}
        ${pkg.displayName || ""}
        ${pkg.arrivalPoint || ""}
        ${pkg.duration || ""}
        ${pkg.kmLimit || ""}
      `.toLowerCase();

      return text.includes(q);
    });
  }, [packages, search]);

  return (
    <div className="p-5 md:p-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-7">
        <div>
          <button
            onClick={() => navigate("/admin")}
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft size={16} />
            Back to States
          </button>

          <p className="text-sm font-semibold text-orange-500">
            HOLIDAY PACKAGES
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            {decodedState}
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            All holiday packages available in {decodedState}.
          </p>
        </div>

        <button
          onClick={() => loadPackages(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Search */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${decodedState} packages...`}
            className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>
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
      ) : filteredPackages.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Package className="mx-auto h-10 w-10 text-slate-300" />

          <h2 className="mt-4 text-lg font-semibold text-slate-800">
            No packages found
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            No packages match your search.
          </p>
        </div>
      ) : (
        <>
          <div className="mb-5 text-sm text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-700">
              {filteredPackages.length}
            </span>{" "}
            package
            {filteredPackages.length !== 1 ? "s" : ""}
          </div>

          {/* Package Cards */}
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredPackages.map((pkg) => {
              const packageId = pkg.id;

              const image =
                pkg.bgImage ||
                pkg.image ||
                pkg.images?.[0] ||
                pkg.itinerary?.[0]?.image ||
                pkg.itinerary?.[0]?.images?.[0];

              return (
                <div
                  key={packageId}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* Image */}
                  <div className="h-44 overflow-hidden bg-slate-100">
                    {image ? (
                      <img
                        src={image}
                        alt={pkg.displayName || pkg.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Package
                          size={42}
                          className="text-slate-300"
                        />
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <h2 className="line-clamp-2 text-lg font-bold text-slate-900">
                      {pkg.displayName || pkg.name}
                    </h2>

                    <div className="mt-4 space-y-2 text-sm text-slate-500">
                      {pkg.duration && (
                        <div className="flex items-center gap-2">
                          <CalendarDays
                            size={16}
                            className="text-orange-500"
                          />
                          {pkg.duration}
                        </div>
                      )}

                      {pkg.kmLimit && (
                        <div className="flex items-center gap-2">
                          <Car
                            size={16}
                            className="text-orange-500"
                          />
                          {pkg.kmLimit}
                        </div>
                      )}
                    </div>

                    {pkg.arrivalPoint && (
                      <p className="mt-3 text-xs text-slate-400">
                        Arrival: {pkg.arrivalPoint}
                      </p>
                    )}

                    <Link
                      to={`/admin/holiday-packages/${encodeURIComponent(
                        decodedState
                      )}/${encodeURIComponent(packageId)}`}
                      className="mt-5 flex items-center justify-center gap-2 rounded-lg border border-orange-500 px-4 py-2.5 text-sm font-semibold text-orange-600 transition hover:bg-orange-500 hover:text-white"
                    >
                      View Package
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}