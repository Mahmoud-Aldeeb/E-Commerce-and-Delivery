// The API answers in English. On the Arabic site the messages we know are shown in Arabic;
// any other message stays as the API wrote it (the ones with a name or a number inside, for example).
// The key is the English message itself, exactly as the API writes it
const AR: Record<string, string> = {
  // The browser
  "Something went wrong. Please try again.": "حدث خطأ ما. حاول مرة أخرى.",
  "Cannot reach the server. Check your connection.":
    "تعذّر الوصول إلى الخادم. تحقق من اتصالك بالإنترنت.",
  "Too many requests. Please wait a moment and try again.":
    "طلبات كثيرة جدًا. انتظر قليلًا ثم حاول مرة أخرى.",

  // Sign in and accounts
  "User already exists with this email":
    "يوجد حساب بهذا البريد الإلكتروني بالفعل",
  "Invalid email or password": "البريد الإلكتروني أو كلمة المرور غير صحيحة",
  'This account is linked to Google. Please sign in with Google, or use "Forgot Password" to create a password for your account.':
    "هذا الحساب مرتبط بجوجل. سجّل الدخول عبر جوجل، أو استخدم «نسيت كلمة المرور» لإنشاء كلمة مرور لحسابك.",
  "Invalid Google token": "رمز جوجل غير صالح",
  "Google did not return an email": "لم تُرجع جوجل بريدًا إلكترونيًا",
  "Your Google email is not verified": "بريدك الإلكتروني في جوجل غير موثّق",
  "This email is already linked to a different Google account":
    "هذا البريد مرتبط بالفعل بحساب جوجل مختلف",
  "User not found": "المستخدم غير موجود",
  'Your account already has a password. Use "Forgot Password" to change it.':
    "حسابك لديه كلمة مرور بالفعل. استخدم «نسيت كلمة المرور» لتغييرها.",
  "This reset link is invalid or has expired.":
    "رابط إعادة التعيين غير صالح أو انتهت صلاحيته.",
  Unauthorized: "غير مصرّح",
  "No token provided, authorization denied":
    "لم يتم تقديم رمز الدخول، تم رفض التصريح",
  "No token provided": "لم يتم تقديم رمز الدخول",
  "Token is not valid": "رمز الدخول غير صالح",
  "Access denied": "تم رفض الوصول",

  // Addresses, favorites, reviews
  "Address not found": "العنوان غير موجود",
  "Product not found": "المنتج غير موجود",
  "You can review a product after it is delivered to you":
    "يمكنك تقييم المنتج بعد توصيله إليك",
  "Review not found": "التقييم غير موجود",

  // Cart and orders
  "A product in your cart is no longer available":
    "أحد المنتجات في سلتك لم يعد متاحًا",
  "Order not found": "الطلب غير موجود",
  "This order is already finished": "هذا الطلب منتهٍ بالفعل",
  "This order can no longer be cancelled": "لم يعد من الممكن إلغاء هذا الطلب",
  "This order is waiting for payment": "هذا الطلب في انتظار الدفع",
  "The order has just changed. Please try again.":
    "تغيّر الطلب للتو. حاول مرة أخرى.",
  "Add a phone number so the courier can reach you":
    "أضف رقم هاتف ليتمكن المندوب من الوصول إليك",
  "Your wallet is empty": "محفظتك فارغة",
  "Your wallet does not cover this order: choose how to pay the rest":
    "محفظتك لا تغطي هذا الطلب: اختر كيف تدفع الباقي",
  "A card payment cannot be under $0.50. Pay the rest in cash, or do not use the wallet":
    "لا يمكن أن تقل الدفعة بالبطاقة عن 0.50$. ادفع الباقي نقدًا، أو لا تستخدم المحفظة",
  "Your wallet balance changed. Please check it and try again":
    "تغيّر رصيد محفظتك. تحقق منه وحاول مرة أخرى",

  // Returns
  "Return not found": "المرتجع غير موجود",
  "A return can only be cancelled while it is waiting for the store":
    "لا يمكن إلغاء المرتجع إلا أثناء انتظار رد المتجر",
  "The return has just changed. Please try again.":
    "تغيّر المرتجع للتو. حاول مرة أخرى.",

  // The browser location (lib/geolocation.ts)
  "Location access is blocked. Allow it in your browser settings, then try again.":
    "الوصول إلى الموقع محظور. اسمح به من إعدادات المتصفح ثم حاول مرة أخرى.",
  "Your location is not available right now. Try again in a moment.":
    "موقعك غير متاح الآن. حاول مرة أخرى بعد قليل.",
  "Finding your location took too long. Try again.":
    "استغرق تحديد موقعك وقتًا طويلًا. حاول مرة أخرى.",
  "Your browser does not support location.": "متصفحك لا يدعم تحديد الموقع.",
  "Could not get your location.": "تعذّر الحصول على موقعك.",

  // The courier portal
  "Delivery not found": "التوصيل غير موجود",
  "Delivery not found or not active": "التوصيل غير موجود أو غير نشط",
  "Invalid OTP": "الكود غير صحيح",
  "Invalid Request": "طلب غير صالح",
  "Your account has been deactivated": "تم إيقاف حسابك",
  "Access denied. Delivery partner only.": "تم رفض الوصول. للمندوبين فقط.",
  "Access is deactivated.": "تم إيقاف الوصول.",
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
