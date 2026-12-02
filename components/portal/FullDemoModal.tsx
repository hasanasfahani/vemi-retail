"use client";

import { useState, useSyncExternalStore } from "react";
import Modal from "./Modal";
import {
  DEFAULT_DIAL,
  readAccessSnapshot,
  submitAccessRequest,
  validateAll,
  validateField,
  type AccessRequest,
  type FieldName,
} from "@/lib/demoAccess";
import { leadForm } from "@/lib/v2Content";

/* The third lead type: someone who hit a gated page and wants to see
   the whole product. Captured with the same contact fields as
   everywhere else and sent through the same endpoint, tagged so the
   notification email says which page they were standing on. */

const noopSubscribe = () => () => {};
type Errors = Partial<Record<FieldName, string>>;

const inputCls = (err?: string) =>
  `w-full rounded-md border bg-surface px-3.5 py-2.5 text-sm text-text outline-none transition placeholder:text-text-muted focus:ring-2 focus:ring-primary/20 ${
    err ? "border-text" : "border-line focus:border-primary"
  }`;

export default function FullDemoModal({
  open,
  onClose,
  source,
}: {
  open: boolean;
  onClose: () => void;
  /* Which page they asked from — goes into the lead. */
  source: string;
}) {
  const session = useSyncExternalStore(noopSubscribe, readAccessSnapshot, () => null);

  const [form, setForm] = useState<AccessRequest>({
    fullName: "",
    email: "",
    dialCode: DEFAULT_DIAL,
    phone: "",
    company: "",
  });
  const [honey, setHoney] = useState("");
  const [industry, setIndustry] = useState("");
  const [customIndustry, setCustomIndustry] = useState("");
  const [industryError, setIndustryError] = useState<string | undefined>();
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");

  /* Seed from the access session the first time the panel opens. */
  const [seeded, setSeeded] = useState(false);
  if (open && !seeded && session) {
    setSeeded(true);
    setForm((c) => ({
      ...c,
      fullName: c.fullName || session.fullName || "",
      email: c.email || session.email || "",
      company: c.company || session.company || "",
      dialCode: session.dialCode || c.dialCode,
      phone: c.phone || session.phone || "",
    }));
    if (session.industry) {
      const known = leadForm.industries.includes(session.industry);
      setIndustry(known ? session.industry : "Other");
      if (!known) setCustomIndustry(session.industry);
    }
  }

  const setF = (key: FieldName, value: string) => {
    setForm((c) => ({ ...c, [key]: value }));
    if (errors[key]) setErrors((c) => ({ ...c, [key]: undefined }));
  };

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const clean = Object.fromEntries(
      Object.entries(validateAll(form)).filter(([, v]) => Boolean(v))
    ) as Errors;

    const badIndustry = !industry
      ? "Please choose your industry."
      : industry === "Other" && !customIndustry.trim()
        ? "Please enter your industry."
        : undefined;
    setIndustryError(badIndustry);

    if (Object.keys(clean).length > 0 || badIndustry) {
      setErrors(clean);
      return;
    }

    setStatus("sending");
    await submitAccessRequest(form, {
      referrer: typeof document !== "undefined" ? document.referrer || "direct" : "direct",
      company_role: honey,
      requestType: "Full demo",
      question: source,
      industry: industry === "Other" ? customIndustry.trim() : industry,
    });
    setStatus("done");
  }

  const field = (
    name: FieldName,
    label: string,
    placeholder: string,
    extra: React.InputHTMLAttributes<HTMLInputElement> = {}
  ) => (
    <div>
      <label htmlFor={`fd-${name}`} className="mb-1.5 block text-xs font-medium text-text">
        {label}
      </label>
      <input
        id={`fd-${name}`}
        className={inputCls(errors[name])}
        value={form[name]}
        placeholder={placeholder}
        onChange={(e) => setF(name, e.target.value)}
        onBlur={(e) =>
          setErrors((c) => ({ ...c, [name]: validateField(name, e.target.value, form) ?? undefined }))
        }
        {...extra}
      />
      {errors[name] ? (
        <p className="mt-1 text-xs" style={{ color: "var(--vm-danger)" }}>
          {errors[name]}
        </p>
      ) : null}
    </div>
  );

  return (
    <Modal open={open} onClose={onClose} labelledBy="full-demo-title" width="max-w-lg">
      <div className="p-7 sm:p-8">
        {status === "done" ? (
          <div className="py-8 text-center">
            <h2 id="full-demo-title" className="text-[24px] font-bold leading-[1.2] tracking-[-0.02em] text-text">
              Request received.
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-text-muted">
              Thank you — our team will be in touch within one business day to walk
              you through the full platform.
            </p>
            <button type="button" onClick={onClose} className="vm-btn vm-btn--secondary mt-6">
              Back to the dashboard
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate>
            <span className="vm-label text-primary-text">Full platform</span>
            <h2 id="full-demo-title" className="mt-2 text-[28px] font-semibold leading-9 text-text">
              Request a full demo
            </h2>
            <p className="mt-2 text-sm text-text-muted">
              We&apos;ll walk you through this module and the rest of the platform
              on a live call, using your categories and markets.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {field("fullName", "Full name", "Your name", { autoComplete: "name" })}
              {field("company", "Company", "Company name", { autoComplete: "organization" })}
              <div className="sm:col-span-2">
                {field("email", "Work email", "you@company.com", { type: "email", autoComplete: "email" })}
              </div>
              <div className="sm:col-span-2">
                {field("phone", "Phone", "e.g. +964 770 123 4567", {
                  type: "tel",
                  inputMode: "tel",
                  maxLength: 24,
                  autoComplete: "tel",
                })}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="fd-industry" className="mb-1.5 block text-xs font-medium text-text">
                  Industry
                </label>
                <select
                  id="fd-industry"
                  value={industry}
                  onChange={(e) => {
                    const value = e.target.value;
                    setIndustry(value);
                    if (value !== "Other") setCustomIndustry("");
                    setIndustryError(undefined);
                  }}
                  className={`${inputCls(industryError)} ${industry ? "text-text" : "text-text-muted"}`}
                >
                  <option value="">Select your industry</option>
                  {leadForm.industries.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>

                {industry === "Other" && (
                  <input
                    aria-label="Specify your industry"
                    value={customIndustry}
                    maxLength={100}
                    onChange={(e) => {
                      setCustomIndustry(e.target.value);
                      setIndustryError(undefined);
                    }}
                    placeholder="Enter your industry"
                    className={`mt-2 ${inputCls(industryError)}`}
                  />
                )}

                {industryError ? (
                  <p className="mt-1 text-xs" style={{ color: "var(--vm-danger)" }}>
                    {industryError}
                  </p>
                ) : null}
              </div>
            </div>

            <div aria-hidden className="absolute h-0 w-0 overflow-hidden">
              <label htmlFor="fd-company-role">Company role</label>
              <input
                id="fd-company-role"
                name="company_role"
                tabIndex={-1}
                autoComplete="off"
                value={honey}
                onChange={(e) => setHoney(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={status === "sending"}
              className="vm-btn vm-btn--primary vm-btn--block mt-6"
            >
              {status === "sending" ? "Sending…" : "Request full demo"}
            </button>
            <p className="mt-3 text-center text-xs text-text-muted">
              We&apos;ll only use your details to arrange this demo.
            </p>
          </form>
        )}
      </div>
    </Modal>
  );
}
