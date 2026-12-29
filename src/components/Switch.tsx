interface Props {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function Switch({ label, checked, onChange }: Props) {
  return (
    <label className="flex min-h-[44px] cursor-pointer items-center gap-3 flex-row-reverse justify-end">
      <span className="font-hand text-2xl">{label}</span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="tick h-9 w-9 shrink-0 cursor-pointer appearance-none"
      />
    </label>
  );
}
