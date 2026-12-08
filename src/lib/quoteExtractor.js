/**
 * Article content ke andar "..." ya “...” me likhe hue quote ko
 * automatically extract karta hai taaki right-side highlight box me pop-out ho sake.
 */
export function extractQuotedHighlight(content = "", fallbackSummary = "") {
  if (!content || typeof content !== "string") {
    return { quote: fallbackSummary, isQuoted: false };
  }

  // Straight "..." aur curly “...” dono double quotes detect karega
  const match = content.match(/["“]([^"”]{12,240})["”]/);

  if (match && match[1]) {
    return {
      quote: match[1].trim(),
      isQuoted: true,
    };
  }

  return {
    quote: fallbackSummary,
    isQuoted: false,
  };
}