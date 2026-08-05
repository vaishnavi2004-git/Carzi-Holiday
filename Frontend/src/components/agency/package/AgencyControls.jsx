export default function AgencyControls({
  operatingStatus,
  approvalStatus,
  onToggle,
  onSave,
  onSubmit,
}) {
  return (
    <div className="mt-10 border-t pt-8">

      <div className="flex items-center justify-between mb-6">

        <div>
          <h2 className="text-xl font-bold">
            Route Status
          </h2>

          <p className="text-gray-500">
            Enable this route to make it available after approval.
          </p>
        </div>

        <label className="flex items-center gap-3">
          <span>Operate Route</span>

          <input
            type="checkbox"
            checked={operatingStatus}
            onChange={onToggle}
            className="w-5 h-5"
          />
        </label>

      </div>

      <div className="mb-6">

        <span className="font-semibold">
          Approval Status :
        </span>

        <span className="ml-2 px-3 py-1 rounded-full bg-orange-100 text-orange-700">
          {approvalStatus}
        </span>

      </div>

      <div className="flex gap-4">

        <button
          onClick={onSave}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
        >
          Save Draft
        </button>

        <button
          onClick={onSubmit}
          className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700"
        >
          Submit For Approval
        </button>

      </div>

    </div>
  );
}