import { useNavigate } from "react-router-dom";
import {
  MapPinned,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

export default function StateCard({
  state,
  packageCount,
}) {
  const navigate = useNavigate();

  return (
    <div className="bg-white/80 backdrop-blur rounded-3xl border border-orange-200 shadow-lg p-6">

      {/* Header */}
      <div className="flex items-center gap-4">

        <div className="bg-orange-100 p-3 rounded-2xl">
          <MapPinned
            className="text-orange-500"
            size={28}
          />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {state}
          </h2>

          <p className="text-gray-500">
            {packageCount} Holiday Packages
          </p>
        </div>

      </div>

      {/* Features */}
      <div className="grid grid-cols-2 gap-y-3 gap-x-6 mt-6 text-gray-700 text-sm">

        <div className="flex items-center gap-2">
          <CheckCircle size={18} className="text-green-500" />
          Manage Routes
        </div>

        <div className="flex items-center gap-2">
          <CheckCircle size={18} className="text-green-500" />
          Update Pricing
        </div>

        <div className="flex items-center gap-2">
          <CheckCircle size={18} className="text-green-500" />
          Submit Approval
        </div>

        <div className="flex items-center gap-2">
          <CheckCircle size={18} className="text-green-500" />
          Operate Packages
        </div>

      </div>

      {/* Button */}
      <div className="flex justify-end mt-6">

        <button
          onClick={() =>
            navigate(`/agency/packages/${encodeURIComponent(state)}`)
          }
          className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition"
        >
          View Routes
          <ArrowRight size={18} />
        </button>

      </div>

    </div>
  );
}