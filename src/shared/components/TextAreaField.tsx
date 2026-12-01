import type { TextareaHTMLAttributes } from "react";

// textarea의 기본 속성(type, value, onChange, autoComplete ...)을 모두 받고 라벨·안내 문구를 추가
interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  label: string;
  hint?: string;
}

export function TextAreaField({id, label, hint, rows = 3, className = "", ...textareaProps}: TextAreaFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-fg-muted">
        {label}
      </label>
      <textarea 
        id={id}
        aria-describedby={hintId}
        {...textareaProps}
        rows={rows}
        className={`py-2 resize-y rounded-md border border-line bg-panel px-2.5 text-base ${className}`}
      />
      {hint && (
        <p id={hintId} className="text-xs text-fg-muted">
          {hint}
        </p>
      )}
    </div>
  );
}