import { useMemo, useState } from "react";
import AgencyRouteCard from "./AgencyRouteCard";

export default function AgencyRouteList({ packages }) {
  const [search, setSearch] = useState("");

  const filteredPackages = useMemo(() => {
    return packages.filter((pkg) => {
      const q = search.toLowerCase();

      return (
        pkg.name?.toLowerCase().includes(q) ||
        pkg.displayName?.toLowerCase().includes(q) ||
        pkg.arrivalPoint?.toLowerCase().includes(q)
      );
    });
  }, [packages, search]);

  return (
    <div className="max-w-7xl mx-auto">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">

        <div>

          <h1 className="text-4xl font-bold text-gray-900">
            Holiday Packages
          </h1>

          <p className="text-gray-500 mt-2">
            Browse and manage your available holiday packages.
          </p>

        </div>

      </div>

      {/* Search */}

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by package or arrival point..."
        className="w-full border border-gray-300 rounded-2xl px-5 py-4 mb-10 focus:outline-none focus:ring-2 focus:ring-orange-400"
      />

      {/* Cards */}

      <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-3">

        {filteredPackages.map((pkg) => (
          <AgencyRouteCard
            key={pkg.id}
            pkg={pkg}
          />
        ))}

      </div>

      {filteredPackages.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          No packages found.
        </div>
      )}

    </div>
  );
}