interface CategoryGlyphProps {
  path: string;
  size?: number;
  strokeWidth?: number;
  color?: string;
}

export function CategoryGlyph({
  path,
  size = 16,
  strokeWidth = 1.8,
  color = "#ffffff",
}: CategoryGlyphProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={path} />
    </svg>
  );
}