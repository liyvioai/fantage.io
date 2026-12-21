/** False for copy that still has a placeholder like `[YOUR PRICE]` in it. */
export const isFinal = (text: string) => !/\[[^\]]+\]/.test(text);
