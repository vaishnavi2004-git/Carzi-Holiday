import React from "react";
import vehicles from "../vehicles.json";

export default function MobilePackageCard({
  mode = "customer",
  packages,
  guestCounts,
  updateGuestCount,
  handleBook,
  setModalPkg,
  setShowAllModalDays,
}) {
  return (
    <div className="pkg-cards">
      {packages.map((pkg, i) => (
        <div
          key={i}
          className="bg-white rounded-2xl overflow-hidden"
          style={{
            border: "1px solid #fed7aa",
            boxShadow: "0 2px 12px rgba(249,115,22,0.09)",
          }}
        >
          {/* Header */}
          <div
            className="px-4 py-3"
            style={{
              borderBottom: "1px solid #fde8d0",
            }}
          >
            <p className="font-semibold text-gray-800 text-sm">
              {pkg.name}
            </p>

            <p className="text-gray-400 text-xs mt-0.5">
              {pkg.duration}
            </p>

            <div className="flex items-center gap-3 mt-2">
              <button
                className="text-xs text-orange-500 underline"
                onClick={() => {
                  setModalPkg(pkg);
                  setShowAllModalDays(false);
                }}
              >
                View Itinerary
              </button>

              <span className="text-[11px] bg-orange-50 text-orange-500 border border-orange-200 rounded-md px-2 py-0.5">
                📍 {pkg.kmLimit}
              </span>
            </div>
          </div>

          {vehicles.map((veh, vIdx) => {
            const rateObj = pkg.rates?.find(
              (r) => r.vehicle === (veh.name || veh)
            );

            if (!rateObj) return null;

            return (
              <div
                key={vIdx}
                className="flex items-center justify-between px-4 py-2.5"
                style={{
                  borderBottom: "1px solid #fde8d0",
                }}
              >
                <span className="text-xs font-medium text-gray-600">
                  {veh.name || veh}
                </span>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold">
                    ₹{rateObj.price.toLocaleString()}
                  </span>

                  {mode === "customer" ? (
                    <button
                      onClick={() =>
                        handleBook(pkg, veh, vIdx, i)
                      }
                      className="text-[11px] px-2.5 py-1 rounded-md bg-orange-500 text-white"
                    >
                      Book
                    </button>
                  ) : (
                    <button
                      className="text-[11px] px-2.5 py-1 rounded-md bg-blue-600 text-white"
                    >
                      Manage
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          <div className="px-4 py-3 flex justify-between">
            <span className="text-xs text-gray-500">
              Guests
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => updateGuestCount(i, -1)}
                className="w-6 h-6 border rounded"
              >
                −
              </button>

              <span>{guestCounts[i] || 1}</span>

              <button
                onClick={() => updateGuestCount(i, 1)}
                className="w-6 h-6 border rounded"
              >
                +
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}