// English is the source of the dictionary. Arabic (ar.ts) must have exactly the same keys
export const en = {
  // What client components read. It is sent to the browser: keep it to what they really use
  client: {
    language: {
      other: "العربية",
      switchLabel: "Switch the language to Arabic",
    },
    error: {
      title: "Something went wrong",
      text: "We couldn't load this page. Please try again in a moment.",
      retry: "Try again",
    },
  },
  // What server components read. It never reaches the browser as text: the page arrives as HTML
  server: {
    notFound: {
      title: "Page not found",
      text: "The page you are looking for does not exist or has moved.",
      home: "Back to home",
    },
  },
} as const;
