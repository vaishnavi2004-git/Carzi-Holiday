export default function DashboardHeader({ agencyName }) {
  const hour = new Date().getHours();

  let greeting = "Good Evening";
  if (hour < 12) greeting = "Good Morning";
  else if (hour < 17) greeting = "Good Afternoon";

  return (
    <div className="bg-white rounded-3xl shadow-lg px-8 py-7 mb-8">
      <h1 className="text-3xl font-bold text-gray-900">
        {greeting},
        <span className="text-orange-500">
          {" "}{agencyName || "Agency"}
        </span>
        👋
      </h1>

      <p className="mt-3 text-gray-500 text-lg">
        Manage your holiday routes, pricing and package approvals.
      </p>
    </div>
  );
}