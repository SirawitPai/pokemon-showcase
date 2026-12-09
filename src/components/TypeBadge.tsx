import type { CSSProperties } from "react";
import { TYPE_COLORS, typeInk, typeLabel, type TypeName } from "../lib/types";

export function TypeBadge({ type, size = "sm" }: { type: TypeName; size?: "sm" | "md" }) {
  return (
    <span
      className={`inline-flex items-center rounded-[4px] font-semibold capitalize leading-none ${
        size === "md" ? "px-2.5 py-[5px] text-[12px]" : "px-2 py-[4px] text-[10px]"
      }`}
      style={{ background: `${TYPE_COLORS[type]}24`, color: typeInk(type) }}
    >
      {typeLabel(type)}
    </span>
  );
}

export function TypeBadges({ types, size }: { types: TypeName[]; size?: "sm" | "md" }) {
  return (
    <span className="flex flex-wrap gap-[5px]">
      {types.map((type) => (
        <TypeBadge key={type} type={type} size={size} />
      ))}
    </span>
  );
}

/** Sets --tint to the primary type colour for soft card backgrounds. */
export function typeTint(types: TypeName[]): CSSProperties {
  return { "--tint": TYPE_COLORS[types[0] ?? "normal"] } as CSSProperties;
}
