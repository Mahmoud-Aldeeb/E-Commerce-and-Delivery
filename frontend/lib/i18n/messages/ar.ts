import type { Messages } from "./types";

export const ar: Messages = {
  client: {
    language: {
      other: "English",
      switchLabel: "التبديل إلى اللغة الإنجليزية",
    },
    error: {
      title: "حدث خطأ ما",
      text: "لم نتمكن من تحميل هذه الصفحة. حاول مرة أخرى بعد قليل.",
      retry: "حاول مرة أخرى",
    },
  },
  server: {
    notFound: {
      title: "الصفحة غير موجودة",
      text: "الصفحة التي تبحث عنها غير موجودة أو تم نقلها.",
      home: "العودة إلى الرئيسية",
    },
  },
};
