import React, { useMemo, useState } from "react";
import Modal from "../UI/Modal";
import { primaryBtn, secondaryBtn } from "../Auth/Fields";

/** Split pasted text on commas, semicolons or new lines; trim and collapse inner spaces. */
export const parseNames = (text) =>
  text
    .split(/[,;\n]/)
    .map((s) => s.trim().replace(/\s+/g, " "))
    .filter(Boolean);

/**
 * Add many names at once (skills, industries…).
 * existing: names already saved, used to flag duplicates before submitting.
 * onSubmit(names) -> Promise<{ added: number, skipped: string[] }>
 */
function BulkAddModal({ open, onClose, title, noun, placeholder, existing = [], onSubmit }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const taken = useMemo(() => new Set(existing.map((n) => String(n).toLowerCase())), [existing]);
  const items = useMemo(() => {
    const seen = new Set();
    return parseNames(text).map((name) => {
      const key = name.toLowerCase();
      const status = taken.has(key) ? "exists" : seen.has(key) ? "repeat" : "new";
      seen.add(key);
      return { name, status };
    });
  }, [text, taken]);
  const fresh = items.filter((i) => i.status === "new");

  const close = () => {
    setText("");
    setResult(null);
    onClose();
  };

  const submit = async () => {
    if (!fresh.length) return;
    setBusy(true);
    try {
      const r = await onSubmit(fresh.map((i) => i.name));
      setResult(r);
      setText("");
    } finally {
      setBusy(false);
    }
  };

  const plural = (n) => `${n} ${noun}${n === 1 ? "" : "s"}`;

  return (
    <Modal
      open={open}
      onClose={close}
      title={title}
      footer={
        <div className="tw-flex tw-items-center tw-justify-between tw-gap-3">
          <span className="tw-text-sm tw-text-ink-faint">{items.length > 0 && `${plural(fresh.length)} ready to add`}</span>
          <div className="tw-flex tw-gap-2">
            <button type="button" onClick={close} className={`${secondaryBtn} !tw-w-auto !tw-px-5 !tw-py-2.5`}>
              {result ? "Done" : "Cancel"}
            </button>
            <button type="button" onClick={submit} disabled={busy || fresh.length === 0} className={`${primaryBtn} !tw-w-auto !tw-px-6 !tw-py-2.5`}>
              {busy ? "Adding…" : fresh.length > 1 ? `Add ${plural(fresh.length)}` : `Add ${noun}`}
            </button>
          </div>
        </div>
      }
    >
      {result && (
        <div role="status" className="tw-mb-4 tw-rounded-xl tw-bg-forest-light tw-px-4 tw-py-3 tw-text-sm tw-text-forest">
          <strong>Added {plural(result.added)}.</strong>
          {result.skipped?.length > 0 && <span> Skipped {result.skipped.length} that already existed: {result.skipped.join(", ")}.</span>}
          <span> You can add more below.</span>
        </div>
      )}

      <label htmlFor="bulk-names" className="tw-mb-1.5 tw-block tw-text-[0.8rem] tw-font-semibold tw-text-ink">
        One per line, or separated by commas
      </label>
      <textarea
        id="bulk-names"
        autoFocus
        rows={5}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        className="tw-block tw-w-full tw-resize-y tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-bg-white tw-p-3 tw-text-[0.95rem] tw-leading-relaxed tw-text-ink tw-outline-none placeholder:tw-text-ink-faint focus:tw-border-forest focus:tw-ring-4 focus:tw-ring-forest/10"
      />

      {items.length > 0 && (
        <ul className="tw-m-0 tw-mt-4 tw-flex tw-list-none tw-flex-wrap tw-gap-2 tw-p-0" aria-label="Preview">
          {items.map((i, idx) => (
            <li
              key={idx}
              title={i.status === "exists" ? "Already exists, will be skipped" : i.status === "repeat" ? "Listed twice, added once" : undefined}
              className={`tw-inline-flex tw-items-center tw-gap-1.5 tw-rounded-full tw-px-3 tw-py-1 tw-text-sm ${
                i.status === "new" ? "tw-bg-forest-light tw-font-medium tw-text-forest" : "tw-bg-paper-deep tw-text-ink-faint tw-line-through"
              }`}
            >
              {i.name}
              {i.status === "exists" && <span className="tw-text-xs tw-no-underline">(exists)</span>}
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

export default BulkAddModal;
