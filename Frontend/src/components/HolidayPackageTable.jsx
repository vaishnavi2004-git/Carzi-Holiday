import React from "react";
import vehicles from "../vehicles.json";
import MobilePackageCard from "./MobilePackageCard";
export default function HolidayPackageTable({
  packages,
  guestCounts,
  updateGuestCount,
  handleBook,
  setModalPkg,
  setShowAllModalDays,
  showTooltip,
  hideTooltip,
  mode = "customer",
}) {
  return (
    <>
      {/* ───────────── Desktop Table ───────────── */}

      <div
        className="pkg-table w-full bg-white rounded-2xl overflow-hidden"
        style={{
          border: "1px solid #fed7aa",
          boxShadow:
            "0 1px 3px rgba(249,115,22,0.08), 0 4px 24px rgba(249,115,22,0.07), 0 0 0 1px rgba(249,115,22,0.04)",
        }}
      >
        <table
          className="w-full border-collapse"
          style={{
            tableLayout: "auto",
          }}
        >
          <thead>
            <tr
              style={{
                background:
                  "linear-gradient(90deg,#f97316 0%,#ea580c 100%)",
              }}
            >
              <th className="px-5 py-3.5 text-left text-white font-semibold text-sm border-r border-white/20 whitespace-nowrap">
                Package Details
              </th>


              {vehicles.map((veh, idx) => (
                <th
                  key={idx}
                  className="px-3 py-3.5 text-center text-white font-semibold text-sm border-r border-white/20"
                >
                  {veh.name || veh}
                </th>
              ))}

              <th className="px-3 py-3.5 text-center text-white font-semibold text-sm whitespace-nowrap">
                Guests
              </th>
            </tr>
          </thead>

        <tbody>
            {packages.map((pkg, i) => (
                <tr
                key={i}
                className="hover:bg-orange-50/60 transition-colors"
                style={{
                    background: i % 2 === 0 ? "#ffffff" : "#fffbf7",
                    borderBottom: "1px solid #fde8d0",
                }}
                >
                {/* Package Details */}
                <td
                    className="px-5 py-4 align-middle"
                    style={{ borderRight: "1px solid #fde8d0" }}
                >
                    <p className="font-semibold text-gray-800 text-sm">
                      {pkg.displayName || pkg.name}
                    </p>

                    <p className="text-gray-400 text-xs mt-1">
                    {pkg.duration}
                    </p>

                    <button
                    className="text-xs text-orange-500 hover:text-orange-700 underline mt-2"
                    onClick={() => {
                        setModalPkg(pkg);
                        setShowAllModalDays(false);
                    }}
                    >
                    View Itinerary
                    </button>

                    <span
                    className="inline-block mt-2 text-[11px] bg-orange-50 text-orange-500 border border-orange-200 rounded-md px-2 py-1 cursor-default"
                    onMouseEnter={(e) =>
                        showTooltip(e, `Km Limit : ${pkg.kmLimit}`)
                    }
                    onMouseLeave={hideTooltip}
                    >
                    📍 Km Limit
                    </span>
                </td>
                
                {vehicles.map((veh, vIdx) => {
                  console.log("Vehicle Header:", veh.name || veh);
                  console.log("Package Rates:", pkg.rates);
                    const rateObj = pkg.rates?.find(
                    (r) => r.vehicle === (veh.name || veh)
                    );

                    return (
                    <td
                        key={vIdx}
                        className="px-2 py-3 text-center"
                        style={{
                        borderRight: "1px solid #fde8d0",
                        }}
                    >
                        {rateObj ? (
                        <div className="flex flex-col items-center gap-2">
                            <span className="font-semibold">
                            ₹{rateObj.price.toLocaleString()}
                            </span>

                            {mode === "customer" ? (
                                <button
                                    onClick={() =>
                                    handleBook(pkg, veh, vIdx, i)
                                    }
                                    className="mt-2 text-xs px-3 py-1 rounded bg-orange-500 text-white"
                                >
                                    Book
                                </button>
                                ) : (
                                <button
                                    className="mt-2 text-xs px-3 py-1 rounded bg-blue-600 text-white"
                                >
                                    Manage
                                </button>
                            )}
                        </div>
                        ) : (
                        <span className="text-gray-300">
                            —
                        </span>
                        )}
                    </td>
                    );
                })}

                <td className="px-3 py-4">
                    <div className="flex items-center justify-center gap-2">
                    <button
                        onClick={() =>
                        updateGuestCount(i, -1)
                        }
                        className="w-6 h-6 rounded border"
                    >
                        −
                    </button>

                    <span>
                        {guestCounts[i] || 1}
                    </span>

                    <button
                        onClick={() =>
                        updateGuestCount(i, 1)
                        }
                        className="w-6 h-6 rounded border"
                    >
                        +
                    </button>
                    </div>
                </td>
                </tr>
            ))}
        </tbody>
        </table>
      </div>

      {/* Mobile cards will come next */}
      <MobilePackageCard
            mode={mode}
            packages={packages}
            guestCounts={guestCounts}
            updateGuestCount={updateGuestCount}
            handleBook={handleBook}
            setModalPkg={setModalPkg}
            setShowAllModalDays={setShowAllModalDays}
        />
    </>
  );
}