/* The H of the HIGAZY wordmark: the owner's mark, two identical interlocking pieces with straight edges, drawn as a vector in currentColor.
   The box is the capital height of the letters (700 units), so in the wordmark it sits on the baseline at cap height. */
export function HMark() {
  return (
    <svg className="h-mark" viewBox="0 0 604 700" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M170 0L302 0L302 199L472 199L472 0L604 0L604 700L472 700L472 331L170 331ZM434 700L302 700L302 501L132 501L132 700L0 700L0 0L132 0L132 369L434 369Z" />
    </svg>
  );
}
