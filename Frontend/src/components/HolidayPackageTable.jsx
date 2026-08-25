import React, { useMemo } from "react";
import MobilePackageCard from "./MobilePackageCard";

export default function HolidayPackageTable({
  packages,
  stateVehicles = [],
  guestCounts,
  updateGuestCount,
  handleBook,
  setModalPkg,
  setShowAllModalDays,
  showTooltip,
  hideTooltip,
  mode = "customer",
}) {
  /*
   * Vehicle columns come ONLY from the STATE configuration.
   *
   * State:
   *   holidayVehicles: [
   *     "A/C Swift Dzire / Etios",
   *     "Innova Crysta",
   *     "SUV(ertiga)"
   *   ]
   *
   * Package rates remain package-specific.
   *
   * This is important:
   * We NEVER build vehicle columns by combining rates from
   * different packages. That was causing extra vehicle columns
   * to appear when one package had an old/extra vehicle.
   */
  const vehicles = useMemo(() => {
    if (!Array.isArray(stateVehicles)) return [];

    const result = [];
    const seen = new Set();

    stateVehicles.forEach((vehicle) => {
      const name = String(vehicle || "").trim();
      if (!name) return;

      const key = name.toLowerCase();

      if (seen.has(key)) return;

      seen.add(key);
      result.push(name);
    });

    return result;
  }, [stateVehicles]);

  const hasValidRate = (rate) => {
    if (!rate) return false;

    if (
      rate.price === "" ||
      rate.price === null ||
      rate.price === undefined
    ) {
      return false;
    }

    const numericPrice = Number(rate.price);

    return (
      Number.isFinite(numericPrice) &&
      numericPrice >= 0
    );
  };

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
            tableLayout: "fixed",
          }}
        >
          <thead>
            <tr
              style={{
                background:
                  "linear-gradient(90deg,#f97316 0%,#ea580c 100%)",
              }}
            >
              <th
                className="px-5 py-3.5 text-left text-white font-semibold text-sm border-r border-white/20"
                style={{
                  width: "25%",
                }}
              >
                Package Details
              </th>

              {vehicles.map((vehicleName) => (
                <th
                  key={vehicleName}
                  className="px-2 py-3.5 text-center text-white font-semibold text-xs border-r border-white/20 align-middle"
                  style={{
                    width: `${50 / Math.max(vehicles.length, 1)}%`,
                    overflowWrap: "anywhere",
                    wordBreak: "break-word",
                    whiteSpace: "normal",
                    lineHeight: "1.15",
                  }}
                  title={vehicleName}
                >
                  {vehicleName}
                </th>
              ))}

              <th
                className="px-2 py-3.5 text-center text-white font-semibold text-sm"
                style={{
                  width: "8%",
                  whiteSpace: "nowrap",
                }}
              >
                Guests
              </th>
            </tr>
          </thead>

          <tbody>
            {packages.map((pkg, packageIndex) => {
              const packageRates = Array.isArray(pkg?.rates)
                ? pkg.rates
                : [];

              return (
                <tr
                  key={pkg?.id || packageIndex}
                  className="hover:bg-orange-50/60 transition-colors"
                  style={{
                    background:
                      packageIndex % 2 === 0
                        ? "#ffffff"
                        : "#fffbf7",
                    borderBottom:
                      "1px solid #fde8d0",
                  }}
                >
                  {/* PACKAGE DETAILS */}

                  <td
                    className="px-5 py-4 align-middle"
                    style={{
                      borderRight:
                        "1px solid #fde8d0",
                      width: "25%",
                    }}
                  >
                    <p className="font-semibold text-gray-800 text-sm">
                      {pkg?.displayName ||
                        pkg?.name ||
                        "Unnamed Package"}
                    </p>

                    <p className="text-gray-400 text-xs mt-1">
                      {pkg?.duration || ""}
                    </p>

                    <button
                      type="button"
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
                        showTooltip(
                          e,
                          `Km Limit : ${
                            pkg?.kmLimit ??
                            "Not specified"
                          }`
                        )
                      }
                      onMouseLeave={hideTooltip}
                    >
                      📍 Km Limit
                    </span>
                  </td>

                  {/* VEHICLE COLUMNS */}

                  {vehicles.map((vehicleName) => {
                    const rateObj =
                      packageRates.find(
                        (rate) =>
                          String(
                            rate?.vehicle || ""
                          )
                            .trim()
                            .toLowerCase() ===
                          vehicleName.toLowerCase()
                      );

                    const rateAvailable =
                      hasValidRate(rateObj);

                    return (
                      <td
                        key={vehicleName}
                        className="px-2 py-3 text-center align-middle"
                        style={{
                          borderRight:
                            "1px solid #fde8d0",
                        }}
                      >
                        {rateAvailable ? (
                          <div className="flex flex-col items-center gap-2">
                            <span className="font-semibold text-gray-800">
                              ₹
                              {Number(
                                rateObj.price
                              ).toLocaleString(
                                "en-IN"
                              )}
                            </span>

                            {mode === "customer" && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleBook(
                                    pkg,
                                    {
                                      name: vehicleName,
                                    },
                                    0,
                                    packageIndex
                                  )
                                }
                                className="mt-2 text-xs px-3 py-1 rounded bg-orange-500 text-white hover:bg-orange-600 transition"
                              >
                                Book
                              </button>
                            )}

                            {mode !== "customer" && (
                              <button
                                type="button"
                                className="mt-2 text-xs px-3 py-1 rounded bg-blue-600 text-white"
                              >
                                Manage
                              </button>
                            )}
                          </div>
                        ) : (
                          /*
                           * Vehicle is configured for this STATE,
                           * but this package has no price for it.
                           *
                           * Blank/null/missing = dash.
                           * Never convert blank to ₹0.
                           */
                          <span className="text-gray-400 font-medium">
                            NA
                          </span>
                        )}
                      </td>
                    );
                  })}

                  {/* GUESTS */}

                  <td className="px-2 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateGuestCount(
                            packageIndex,
                            -1
                          )
                        }
                        className="w-6 h-6 rounded border border-gray-300 hover:bg-gray-50 transition"
                      >
                        −
                      </button>

                      <span className="min-w-[20px] text-center">
                        {guestCounts[
                          packageIndex
                        ] || 1}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          updateGuestCount(
                            packageIndex,
                            1
                          )
                        }
                        className="w-6 h-6 rounded border border-gray-300 hover:bg-gray-50 transition"
                      >
                        +
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MOBILE */}

      <MobilePackageCard
        mode={mode}
        packages={packages}
        vehicles={vehicles}
        guestCounts={guestCounts}
        updateGuestCount={updateGuestCount}
        handleBook={handleBook}
        setModalPkg={setModalPkg}
        setShowAllModalDays={setShowAllModalDays}
      />
    </>
  );
}