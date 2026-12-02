"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/overlay";

/** Date + time + place (+ note) dialog for Try Before Rent: the renter's request and the lender's "Suggest another time". */
export function FittingForm({
  open,
  onClose,
  title,
  intro,
  submitLabel,
  initial,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  intro: string;
  submitLabel: string;
  initial: { at: string; place: string };
  /** Returns an error to show, or null when done. */
  onSubmit: (v: { at: string; place: string; note: string }) => string | null;
}) {
  return (
    <Modal open={open} onClose={onClose} labelledBy="fit-title">
      {open && <Fields onClose={onClose} title={title} intro={intro} submitLabel={submitLabel} initial={initial} onSubmit={onSubmit} />}
    </Modal>
  );
}

function Fields({ onClose, title, intro, submitLabel, initial, onSubmit }: Omit<Parameters<typeof FittingForm>[0], "open">) {
  const [date, setDate] = useState(initial.at.slice(0, 10));
  const [time, setTime] = useState(initial.at.slice(11, 16));
  const [place, setPlace] = useState(initial.place);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  return (
    <form
      className="p-6 pt-8"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!date || !time) return setError("Pick a date and time.");
        const err = onSubmit({ at: `${date}T${time}:00`, place, note });
        if (err) setError(err);
        else onClose();
      }}
    >
      <h2 id="fit-title" className="text-lg font-semibold">
        {title}
      </h2>
      <p className="mt-1 text-sm text-muted">{intro}</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="min-w-0">
          <label htmlFor="fit-date" className="block text-sm font-semibold">
            Date
          </label>
          <input id="fit-date" type="date" className="input mt-1.5 min-w-0" value={date} onChange={(e) => (setError(""), setDate(e.target.value))} />
        </div>
        <div className="min-w-0">
          <label htmlFor="fit-time" className="block text-sm font-semibold">
            Time
          </label>
          <input id="fit-time" type="time" step={900} className="input mt-1.5 min-w-0" value={time} onChange={(e) => (setError(""), setTime(e.target.value))} />
        </div>
      </div>
      <label htmlFor="fit-place" className="mt-4 block text-sm font-semibold">
        Place
      </label>
      <input id="fit-place" className="input mt-1.5" maxLength={60} value={place} onChange={(e) => (setError(""), setPlace(e.target.value))} />
      <label htmlFor="fit-note" className="mt-4 block text-sm font-semibold">
        Note <span className="font-normal text-muted">(optional)</span>
      </label>
      <textarea id="fit-note" rows={2} maxLength={140} className="input mt-1.5 resize-none" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. I'll bring my own heels" />
      {error && (
        <p className="mt-3 rounded-xl bg-bad-bg px-3 py-2 text-sm text-bad" role="alert">
          {error}
        </p>
      )}
      <div className="mt-5 flex gap-2">
        <button type="button" className="btn-white flex-1" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn-primary flex-1">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
