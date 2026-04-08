import { Check, X } from 'lucide-react'

export default function ToggleButton({ label, value, onChange, icon: Icon }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={`flex items-center gap-3 w-full px-4 py-3.5 rounded-xl border transition-all ${
        value
          ? 'border-accent/40 bg-accent-glow text-accent'
          : 'border-border bg-bg-card text-text-secondary hover:border-text-muted'
      }`}
    >
      {Icon && <Icon className="w-5 h-5 shrink-0 opacity-70" />}
      <span className="flex-1 text-left font-medium text-sm">{label}</span>
      <span
        className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
          value ? 'bg-accent text-white' : 'bg-bg-card-hover text-text-muted'
        }`}
      >
        {value ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
      </span>
    </button>
  )
}
