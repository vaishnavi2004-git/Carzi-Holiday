import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getAgencyProfile,
  logoutAgency,
} from "../../services/agencyAuthService";

import { getPackageCatalog } from "../../services/agencyPackageService";

import DashboardHeader from "./dashboard/DashboardHeader";
import DashboardStats from "./dashboard/DashboardStats";
import PackageCatalog from "./dashboard/PackageCatalog";

export default function AgencyDashboard() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const profileData = await getAgencyProfile();
        setProfile(profileData);

        const catalogData = await getPackageCatalog();
        setCatalog(catalogData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const handleLogout = async () => {
    try {
      await logoutAgency();
      navigate("/");
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div style={styles.loading}>
        Loading Dashboard...
      </div>
    );
  }

  return (
    <div
      className="min-h-screen p-8"
      style={{
        background:
          "linear-gradient(160deg,#fff7ed 0%,#ffedd5 40%,#fef3c7 70%,#fff7ed 100%)",
      }}
    >
      <DashboardHeader
        agencyName={profile?.agencyName}
      />

      <DashboardStats
        draft={0}
        pending={0}
        approved={0}
        rejected={0}
      />

      <PackageCatalog
        states={catalog}
      />
    </div>
  );
}

const styles = {

  loading: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: 20,
    fontWeight: 600,
  },
};