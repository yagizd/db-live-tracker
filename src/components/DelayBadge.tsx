"use client";

interface Props {
  delay: number | null;
}

export default function DelayBadge({ delay }: Props) {
  if (delay === null || delay === 0) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
        Zamanında
      </span>
    );
  }

  const minutes = Math.round(delay / 60);
  if (delay <= 300) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
        +{minutes}dk
      </span>
    );
  }

  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
      +{minutes}dk
    </span>
  );
}
