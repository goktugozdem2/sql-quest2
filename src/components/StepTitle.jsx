// The numbered heading of one step on the challenge screen (2026-12-23,
// design review 2026-12-16: "steps 1-2-3-4, in order, without scrolling").
// The number is a label, not a control: no hover, no pointer, never the
// accent colour (DESIGN.md).
export default function StepTitle({ n, children }) {
  return (
    <h3 data-testid={`challenge-step-${n}`} className="flex items-center gap-2.5 text-base font-bold text-[#F2F0EA]">
      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-purple-500/50 bg-purple-500/15 text-xs font-bold tabular-nums text-purple-200">{n}</span>
      {children}
    </h3>
  );
}
