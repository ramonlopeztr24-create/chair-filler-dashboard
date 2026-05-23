"use client";

import { useState, useRef, useEffect } from "react";

interface EditableTextProps {
  value: string;
  onSave: (v: string) => void;
  className?: string;
}

export default function EditableText({ value, onSave, className }: EditableTextProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  useEffect(() => { setDraft(value); }, [value]);

  if (editing) {
    return (
      <input
        ref={inputRef}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => { setEditing(false); if (draft.trim()) onSave(draft.trim()); }}
        onKeyDown={(e) => {
          if (e.key === "Enter") { setEditing(false); if (draft.trim()) onSave(draft.trim()); }
          if (e.key === "Escape") { setEditing(false); setDraft(value); }
        }}
        className={`bg-transparent border-0 border-b-2 border-gold/50 outline-none w-full caret-gold ${className}`}
        style={{
          fontSize: "inherit",
          fontFamily: "inherit",
          fontStyle: "inherit",
          fontWeight: "inherit",
          letterSpacing: "inherit",
          lineHeight: "inherit",
          color: "inherit",
          padding: 0,
          margin: 0,
          borderRadius: 0,
          boxShadow: "none",
          WebkitAppearance: "none",
        }}
      />
    );
  }

  return (
    <span
      onClick={() => setEditing(true)}
      className={`cursor-pointer border-b border-transparent hover:border-gold/30 transition-colors duration-200 ${className}`}
      title="Click to edit"
    >
      {value}
    </span>
  );
}
