function Card({ title, value, color }) {
  return (
    <div
      className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 border-l-4"
      style={{ borderColor: color }}
    >
      <div className="px-6 py-5">
        <p className="text-sm font-medium text-gray-500">
          {title}
        </p>

        <div className="flex items-end justify-between mt-3">
          <h2 className="text-4xl font-bold text-gray-900 leading-none">
            {value}
          </h2>

          <span className="text-xs text-gray-400">
            Packages
          </span>
        </div>
      </div>
    </div>
  );
}

export default function DashboardStats({
  draft,
  pending,
  approved,
  rejected,
}) {
  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-5 mb-10">
      <Card
        title="Draft"
        value={draft}
        color="#3B82F6"
      />

      <Card
        title="Pending Approval"
        value={pending}
        color="#F59E0B"
      />

      <Card
        title="Approved Routes"
        value={approved}
        color="#22C55E"
      />

      <Card
        title="Rejected"
        value={rejected}
        color="#EF4444"
      />
    </div>
  );
}