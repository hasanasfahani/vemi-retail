"use client";

/* Invite a teammate (docs/PORTAL-UX-PLAN.md T7, PD7).

   Name, work email, job title, access level and markets. Inviting adds
   the person to the Users list as "Invited". The portal runs on
   illustrative data, so no email goes out, and nothing on this dialog
   claims one does: it says where the person will appear, which is true. */

import { useState, type FormEvent } from "react";
import { Dialog } from "@/components/vemi/Dialog";
import { Button } from "@/components/vemi/Button";
import { TextField } from "@/components/vemi/Field";
import Dropdown from "@/components/market/Dropdown";
import { governorates } from "@/lib/market";
import type { Access, User } from "@/lib/market/settings";

const ACCESS: { value: Access; label: string; hint: string }[] = [
  { value: "Read only", label: "Read only", hint: "Sees every page and report; can't raise follow-ups or change setup." },
  { value: "Read & act", label: "Read & act", hint: "Sees everything and raises follow-up audits." },
  { value: "Full access", label: "Full access", hint: "Everything, plus Audit Setup and Users & Settings." },
];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function marketsLabel(markets: string[] | undefined): string {
  if (!markets || markets.length === 0 || markets.length === governorates.length) return "All governorates";
  return markets.map((id) => governorates.find((g) => g.id === id)?.name ?? id).join(", ");
}

export default function InviteDialog({
  open,
  onClose,
  onInvite,
  taken,
}: {
  open: boolean;
  onClose: () => void;
  onInvite: (user: User) => void;
  /* Emails already on the list, so a person is not invited twice. */
  taken: string[];
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [access, setAccess] = useState<Access>("Read & act");
  const [markets, setMarkets] = useState<string[]>([]);
  const [tried, setTried] = useState(false);

  const cleanEmail = email.trim().toLowerCase();
  const nameError = tried && !name.trim() ? "Add their name." : undefined;
  const emailError = !tried
    ? undefined
    : !EMAIL.test(cleanEmail)
      ? "Use a work email, like name@company.com."
      : taken.includes(cleanEmail)
        ? "This person is already on the list."
        : undefined;

  const reset = () => {
    setName("");
    setEmail("");
    setRole("");
    setAccess("Read & act");
    setMarkets([]);
    setTried(false);
  };

  const close = () => {
    reset();
    onClose();
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (!name.trim() || !EMAIL.test(cleanEmail) || taken.includes(cleanEmail)) return;
    onInvite({
      id: `inv-${Date.now().toString(36)}`,
      name: name.trim(),
      email: cleanEmail,
      role: role.trim() || "Team member",
      access,
      status: "Invited",
      owns: `${cleanEmail} · ${marketsLabel(markets)}`,
      markets,
    });
    reset();
  };

  const accessMeta = ACCESS.find((a) => a.value === access)!;
  const toggleMarket = (id: string) =>
    setMarkets((held) => (held.includes(id) ? held.filter((m) => m !== id) : [...held, id]));

  return (
    <Dialog
      open={open}
      onClose={close}
      width={520}
      title="Invite a teammate"
      description="They join the list below as invited until they first sign in."
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" form="invite-form">
            Invite
          </Button>
        </>
      }
    >
      <form id="invite-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
        <TextField
          label="Full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="off"
          error={nameError}
        />
        <TextField
          label="Work email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="off"
          error={emailError}
        />
        <TextField
          label="Job title"
          optional
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder="Key Account Manager"
          autoComplete="off"
        />
        <div className="vm-field">
          <span className="vm-field__label">Access</span>
          <Dropdown
            block
            single
            label="Access"
            summary={accessMeta.label}
            active={false}
            options={ACCESS.map((a) => ({ value: a.value, label: a.label }))}
            selected={[access]}
            onToggle={(value) => setAccess(value as Access)}
          />
          <div className="vm-field__hint">{accessMeta.hint}</div>
        </div>
        <div className="vm-field">
          <span className="vm-field__label">Markets</span>
          <Dropdown
            block
            label="Markets"
            summary={markets.length === 0 ? "All governorates" : markets.length === 1 ? marketsLabel(markets) : `${markets.length} governorates`}
            active={false}
            options={governorates.map((g) => ({ value: g.id, label: g.name }))}
            selected={markets}
            onToggle={toggleMarket}
          />
          <div className="vm-field__hint">Leave it on all governorates, or pick the ones they cover.</div>
        </div>
      </form>
    </Dialog>
  );
}
