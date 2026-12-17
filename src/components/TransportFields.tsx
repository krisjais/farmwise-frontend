"use client";

import { transportLabels, transportVehicles, type TransportMode, type TransportPolicy } from "@/lib/rentals";
import { rentalText } from "@/lib/rentalText";
import { useFarmWise } from "@/components/FarmWiseProvider";

const modes = Object.entries(transportLabels) as [TransportMode, string][];
const rates = [
  ["deliveryBasePaise", "Delivery base (₹)"], ["deliveryPerKmPaise", "Delivery per km (₹)"],
  ["collectionBasePaise", "Collection base (₹)"], ["collectionPerKmPaise", "Collection per km (₹)"],
] as const;

export function TransportFields({ policy, onChange }: { policy: TransportPolicy; onChange: (policy: TransportPolicy) => void }) {
  const tr = rentalText(useFarmWise().locale);
  return (
    <fieldset className="space-y-2.5 rounded-xl border border-[#DCE7E1] p-3 text-[13px] text-[#334E68]">
      <legend className="px-1 font-semibold text-[#062756]">Transport options and rates</legend>
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        {modes.map(([mode]) => <label key={mode} className="flex min-h-9 items-center gap-1.5">
          <input type="checkbox" className="accent-[#007A6E]" checked={policy.modes.includes(mode)}
            onChange={(event) => onChange({ ...policy, modes: event.target.checked ? [...policy.modes, mode] : policy.modes.filter((value) => mode !== value) })} />
          {tr(mode)}
        </label>)}
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <label className="grid gap-1">Maximum delivery radius (km)
          <input type="number" required min="0.1" max="50" step="0.1" value={policy.maxDeliveryRadiusKm}
            onChange={(e) => onChange({ ...policy, maxDeliveryRadiusKm: Number(e.target.value) })}
            className="h-10 min-w-0 rounded-lg border border-[#DCE7E1] bg-white px-2" />
        </label>
        {rates.map(([key, label]) => <label key={key} className="grid gap-1">{label}
          <input type="number" required min="0" max="100000" step="0.01" value={policy[key] / 100}
            onChange={(event) => onChange({ ...policy, [key]: Math.round(Number(event.target.value) * 100) })}
            className="h-10 min-w-0 rounded-lg border border-[#DCE7E1] bg-white px-2" />
        </label>)}
        {([["equipmentWeightKg", "weight", 0.1, 100000], ["equipmentQuantity", "quantity", 1, 10000]] as const).map(([key, label, step, max]) => <label key={key} className="grid gap-1">{tr(label)}
          <input className="h-10 min-w-0 rounded-lg border border-[#DCE7E1] bg-white px-2" type="number" min={step} max={max} step={step} value={policy[key] ?? ""}
            onChange={(event) => onChange({ ...policy, [key]: event.target.value ? Number(event.target.value) : undefined })} />
        </label>)}
        <label className="grid gap-1">{tr("size")}
          <input className="h-10 min-w-0 rounded-lg border border-[#DCE7E1] bg-white px-2" maxLength={60} value={policy.equipmentSize ?? ""}
            onChange={(event) => onChange({ ...policy, equipmentSize: event.target.value || undefined })} />
        </label>
        <label className="grid gap-1">{tr("vehicleType")}
          <select className="h-10 min-w-0 rounded-lg border border-[#DCE7E1] bg-white px-2" value={policy.vehicle ?? ""}
            onChange={(event) => onChange({ ...policy, vehicle: transportVehicles.find((value) => value === event.target.value) })}>
            <option value="">—</option>
            {transportVehicles.map((vehicle) => <option key={vehicle} value={vehicle}>{tr(vehicle)}</option>)}
          </select>
        </label>
      </div>
    </fieldset>
  );
}
