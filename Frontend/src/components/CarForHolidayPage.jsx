import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  getState,
  subscribeToState,
} from "../utils/holidayPackages";
import vehicles from "../vehicles.json";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import ItineraryModal from "../components/ItineraryModal";
import HolidayPackageTable from "../components/HolidayPackageTable";


export default function CarForHolidayPage() {
  const location = useLocation();
  const searchQuery = location.state?.searchQuery || "";

  const [selectedState, setSelectedState] = useState({
    bgImage: "",
    packages: [],
  });
  const [guestCounts, setGuestCounts] = useState({});
  const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0, text: "" });
  const [loggedIn, setLoggedIn] = useState(false);
  const navigate = useNavigate();

  const [modalPkg, setModalPkg] = useState(null);
  const [showAllModalDays, setShowAllModalDays] = useState(false);

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (user) => setLoggedIn(!!user));
    return () => unsubscribe();
  }, []);

useEffect(() => {
  if (!searchQuery) {
    setSelectedState({
      bgImage: "",
      packages: [],
    });

    return;
  }

  const stateName = searchQuery
    .split(" ")
    .map(
      (word) =>
        word.charAt(0).toUpperCase() +
        word.slice(1)
    )
    .join(" ");

  let unsubscribe = () => {};

  const startRealtimeListener = async () => {
    try {
      const state = await getState(stateName);

      unsubscribe = subscribeToState(
        stateName,
        ({ state: realtimeState, packages }) => {
          setSelectedState({
            bgImage:
              realtimeState?.bgImage ||
              state?.bgImage ||
              "",
            packages,
          });
        },
        (error) => {
          console.error(
            "Realtime holiday package error:",
            error
          );

          setSelectedState({
            bgImage: "",
            packages: [],
          });
        }
      );
    } catch (error) {
      console.error(
        "Failed to start holiday package listener:",
        error
      );

      setSelectedState({
        bgImage: "",
        packages: [],
      });
    }
  };

  startRealtimeListener();

  return () => {
    unsubscribe();
  };
}, [searchQuery]);

  const updateGuestCount = (pkgIndex, value) => {
    setGuestCounts((prev) => {
      const current = prev[pkgIndex] || 1;
      return { ...prev, [pkgIndex]: Math.max(1, Math.min(10, current + value)) };
    });
  };

  const showTooltip = (event, text) => {
    const rect = event.target.getBoundingClientRect();
    setTooltip({
      visible: true,
      x: rect.left + rect.width / 2,
      y: rect.top > 80 ? rect.top - 44 : rect.bottom + 12,
      text,
    });
  };

  const hideTooltip = () => setTooltip({ visible: false, x: 0, y: 0, text: "" });

  const handleBook = (pkg, veh, vIdx, pkgIdx) => {
    const rateObj = pkg.rates?.find((r) => r.vehicle === (veh.name || veh));
    if (!rateObj) return;

    const vehicleCapacity = veh.capacity || 4;
    const guests = guestCounts[pkgIdx] || 1;

    if (guests > vehicleCapacity) {
      alert(`${veh.name || veh} fits max ${vehicleCapacity} guests.`);
      return;
    }

    if (!loggedIn) {
      navigate("/login", { state: { from: location } });
    } else {
      navigate("/book", {
        state: {
          package: pkg,
          vehicle: veh,
          guests,
          price: rateObj.price,
        },
      });
    }
  };

  if (selectedState.packages.length === 0) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "linear-gradient(135deg, #fff7ed 0%, #ffedd5 50%, #fed7aa 100%)" }}
      >
        <p className="text-gray-400 text-sm">No packages found for "{searchQuery}"</p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen"
      style={{
        background: "linear-gradient(160deg, #fff7ed 0%, #ffedd5 40%, #fef3c7 70%, #fff7ed 100%)",
      }}
    >
      <style>{`
        .page-bg::before {
          content: '';
          position: fixed;
          inset: 0;
          background-image: radial-gradient(circle, #f9731620 1px, transparent 1px);
          background-size: 28px 28px;
          pointer-events: none;
          z-index: 0;
        }

        /* Mobile: stack each package as a card */
        @media (max-width: 640px) {
          .pkg-table { display: none; }
          .pkg-cards { display: flex; flex-direction: column; gap: 12px; }
        }
        @media (min-width: 641px) {
          .pkg-table { display: table; }
          .pkg-cards { display: none; }
        }
      `}</style>

      <div className="page-bg relative z-10">
        {/* Hero */}
        <div
          className="w-full bg-center bg-cover relative"
          style={{ height: "180px", backgroundImage: `url(${selectedState.bgImage})` }}
        >
          <div className="absolute inset-0 bg-black/35" />
          <div className="absolute bottom-4 left-6">
            <span className="text-white text-lg font-bold tracking-wide drop-shadow-md">
              {searchQuery}
            </span>
            <p className="text-white/75 text-xs mt-0.5">Holiday Packages</p>
          </div>
        </div>

        <div className="px-3 sm:px-6 py-6">
          {/* Section header */}
          <div className="flex items-center gap-3 mb-4">
            <div className="h-5 w-1 rounded-full bg-orange-500" />
            <h2 className="text-sm font-semibold text-gray-700 tracking-wide uppercase">
              Available Packages
            </h2>
            <div className="flex-1 h-px bg-orange-200/60" />
          </div>

          {/* ── DESKTOP TABLE ── */}
          <HolidayPackageTable
              mode="customer"
              packages={selectedState.packages}
              guestCounts={guestCounts}
              updateGuestCount={updateGuestCount}
              handleBook={handleBook}
              setModalPkg={setModalPkg}
              setShowAllModalDays={setShowAllModalDays}
              showTooltip={showTooltip}
              hideTooltip={hideTooltip}
          />


          {/* ── MOBILE CARDS ── */}
          

          <p className="text-xs text-gray-400 mt-3 text-center">
            Prices are per trip inclusive of driver
          </p>
        </div>
      </div>

      {/* Itinerary Modal */}
      <ItineraryModal
        open={!!modalPkg}
        onClose={() => setModalPkg(null)}
        pkg={modalPkg}
        showAll={showAllModalDays}
        setShowAll={setShowAllModalDays}
      />

      {/* Tooltip */}
      {tooltip.visible && (
        <div
          className="fixed z-50 px-2.5 py-1 rounded-md bg-gray-800 text-white text-xs pointer-events-none shadow-lg whitespace-nowrap"
          style={{
            top: tooltip.y,
            left: tooltip.x,
            transform: "translate(-50%, -100%)",
          }}
        >
          <div dangerouslySetInnerHTML={{ __html: tooltip.text }} />
        </div>
      )}
    </div>
  );
}