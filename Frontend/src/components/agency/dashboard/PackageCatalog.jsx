import StateCard from "./StateCard";

export default function PackageCatalog({ states = [] }) {
  return (
    <div className="mt-10">

      <div className="mb-8">

        <h2 className="text-4xl font-bold text-gray-900">
          Holiday Packages
        </h2>

        <p className="mt-2 text-lg text-gray-600">
          Select a state to manage holiday routes, pricing and approvals.
        </p>

      </div>

      <div className="max-w-6xl mx-auto">

        {states.map((item) => (
          <StateCard
            key={item.state}
            state={item.state}
            packageCount={item.packageCount}
          />
        ))}

      </div>

    </div>
  );
}