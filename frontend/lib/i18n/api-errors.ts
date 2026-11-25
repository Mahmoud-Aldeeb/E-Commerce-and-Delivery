// The API answers in English. On the Arabic site the messages we know are shown in Arabic;
// any other message stays as the API wrote it. The key is the English message itself
const AR: Record<string, string> = {
  "Something went wrong. Please try again.": "حدث خطأ ما. حاول مرة أخرى.",
  "Cannot reach the server. Check your connection.":
    "تعذّر الوصول إلى الخادم. تحقق من اتصالك بالإنترنت.",
  "Too many requests. Please wait a moment and try again.":
    "طلبات كثيرة جدًا. انتظر قليلًا ثم حاول مرة أخرى.",
};

// Not a hook: the errors are built inside event handlers, where the language is the one of <html lang>
export function translateApiError(message: string): string {
  if (
    typeof document === "undefined" ||
    document.documentElement.lang !== "ar"
  ) {
    return message;
  }
  return AR[message] ?? message;
}
