"use client";

import { useState, type FormEvent } from "react";
import { updateAccountAccess, type AdminDashboardData, type ManagedRole } from "@/lib/admin";

const choices: ReadonlyArray<{ role: ManagedRole; label: string }> = [
  { role: "owner", label: "Equipment owner" },
  { role: "reviewer", label: "Local reviewer" },
];

type Account = AdminDashboardData["users"][number];

export function AccountAccess({
  account, onSaved, onRefresh,
}: {
  account: Account;
  onSaved: (roles: string[]) => void;
  onRefresh: () => void;
}) {
  const [expectedRoles, setExpectedRoles] = useState<ManagedRole[] | null>(null);
  const [roles, setRoles] = useState<ManagedRole[]>([]);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [message, setMessage] = useState("");
  const editorId = `account-access-${account.id}`;

  if (account.roles.includes("admin")) {
    return <p className="text-[13px] text-[#5C728A]">Protected administrator account</p>;
  }

  function openEditor() {
    const currentRoles = choices.map(({ role }) => role).filter((role) => account.roles.includes(role));
    setExpectedRoles(currentRoles);
    setRoles(currentRoles);
    setReason("");
    setMessage("");
    setConflict(false);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !expectedRoles) return;
    setMessage("");
    setSaving(true);
    try {
      const result = await updateAccountAccess(account.id, { roles, expectedRoles, reason });
      if (result.kind === "saved") {
        setExpectedRoles(null);
        onSaved(result.roles);
      } else {
        setMessage(result.message);
        if (result.status === 409) setConflict(true);
        if ([401, 403, 404, 409].includes(result.status)) onRefresh();
      }
    } catch {
      setMessage("Could not confirm the change. Try saving again.");
    } finally {
      setSaving(false);
    }
  }

  const changed = expectedRoles && choices.some(({ role }) => roles.includes(role) !== expectedRoles.includes(role));

  return (
    <div>
      <button
        type="button"
        aria-label={`Manage access for ${account.name}`}
        aria-expanded={expectedRoles !== null}
        aria-controls={expectedRoles ? editorId : undefined}
        disabled={saving}
        onClick={() => expectedRoles ? setExpectedRoles(null) : openEditor()}
        className="min-h-11 rounded-lg border border-[#DCE7E1] bg-white px-3 text-[13px] font-semibold text-[#007A6E] hover:bg-[#E6F7EB]"
      >
        Manage access
      </button>
      {expectedRoles && (
        <form id={editorId} onSubmit={save} className="mt-3 space-y-3 border-t border-[#DCE7E1] pt-3">
          <fieldset disabled={saving || conflict}>
            <legend className="text-[13px] font-semibold text-[#062756]">Additional permissions</legend>
            {choices.map(({ role, label }) => (
              <label key={role} className="flex min-h-11 items-center gap-2 text-[14px] text-[#062756]">
                <input
                  type="checkbox"
                  checked={roles.includes(role)}
                  onChange={(event) => setRoles(event.target.checked ? [...roles, role] : roles.filter((value) => value !== role))}
                  className="size-4 shrink-0 accent-[#007A6E]"
                />
                {label}
              </label>
            ))}
          </fieldset>
          <label className="block text-[13px] font-semibold text-[#062756]">
            Reason for the change
            <textarea
              required
              minLength={3}
              maxLength={240}
              rows={2}
              value={reason}
              disabled={saving || conflict}
              onChange={(event) => setReason(event.target.value)}
              className="mt-1 block w-full resize-y rounded-lg border border-[#DCE7E1] bg-white px-3 py-2 text-[16px] font-normal"
            />
          </label>
          {message && <p role="alert" className="text-[13px] text-[#B91C1C]">{message}</p>}
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={saving || conflict || !changed || reason.trim().length < 3}
              className="min-h-11 rounded-lg bg-[#007A6E] px-3 text-[13px] font-semibold text-white hover:bg-[#006157] disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save access"}
            </button>
            <button type="button" disabled={saving} onClick={() => setExpectedRoles(null)} className="min-h-11 px-3 text-[13px] font-semibold text-[#334E68]">
              {conflict ? "Close editor" : "Cancel"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
