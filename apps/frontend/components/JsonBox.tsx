'use client';

export function JsonBox({ value }: { value: unknown }) {
  return (
    <pre className="bg-gray-900 text-gray-100 rounded-xl p-4 overflow-auto text-xs">
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}
