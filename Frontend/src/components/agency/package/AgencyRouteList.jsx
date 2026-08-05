import AgencyRouteCard from "./AgencyRouteCard";

export default function AgencyRouteList({ packages }) {

  return (

    <div>

      <div className="flex justify-between items-center mb-8">

        <h1 className="text-3xl font-bold">
          Holiday Routes
        </h1>

      <div />

      </div>

      <input
        placeholder="Search Package..."
        className="border rounded-xl px-5 py-3 w-full mb-8"
      />

      <div className="grid lg:grid-cols-3 gap-8">

        {packages.map((pkg) => (
          <AgencyRouteCard
            key={pkg.id}
            pkg={pkg}
          />
        ))}

      </div>

    </div>
  );
}