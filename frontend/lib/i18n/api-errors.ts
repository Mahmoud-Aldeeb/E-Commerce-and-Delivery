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
  "Your wallet balance changed. Please check it and try again":
    "تغيّر رصيد محفظتك. تحقق منه وحاول مرة أخرى",

  // Returns
  // Paymob could not start the payment of a card order (server-nest/src/paymob/paymob.service.ts)
  "The payment could not be started. Please try again":
    "تعذّر بدء الدفع. حاول مرة أخرى.",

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
  "Location access is blocked. Allow it in your browser settings.":
    "الوصول إلى الموقع محظور. اسمح به من إعدادات المتصفح.",
  "Could not get your location.": "تعذّر الحصول على موقعك.",

  // Returns (server-nest/src/returns/return-rules.ts). The number of days is the one of RETURN_WINDOW_DAYS
  "Choose at least one item to return": "اختر منتجًا واحدًا على الأقل لإرجاعه",
  "One of the items is not in this order": "أحد المنتجات ليس في هذا الطلب",
  "Quantity must be a whole number above 0":
    "يجب أن تكون الكمية عددًا صحيحًا أكبر من 0",
  "Only a delivered order can be returned":
    "لا يمكن إرجاع إلا الطلب الذي تم تسليمه",
  "This order has no delivery date: please contact the store to return it":
    "ليس لهذا الطلب تاريخ تسليم: تواصل مع المتجر لإرجاعه",
  "The 14 days to return this order have passed":
    "انتهت الـ14 يومًا المخصصة لإرجاع هذا الطلب",
  "A card payment is refunded to the card":
    "المبلغ المدفوع بالبطاقة يُسترد إلى البطاقة",
  "An order paid from the wallet is refunded to the wallet":
    "الطلب المدفوع من المحفظة يُسترد إلى المحفظة",
  "This refund method is not available for this order":
    "طريقة الاسترداد هذه غير متاحة لهذا الطلب",
  "Enter the mobile number of your wallet, like 01012345678":
    "أدخل رقم الموبايل الخاص بمحفظتك، مثل 01012345678",
  "Enter your InstaPay address (like name@instapay) or the mobile number linked to it":
    "أدخل عنوان إنستاباي (مثل name@instapay) أو رقم الموبايل المرتبط به",

  // Coupons (server-nest/src/coupons/coupon-rules.ts) and the checkout
  "This code is not valid": "هذا الكود غير صالح",
  "This code is not valid yet": "هذا الكود غير صالح بعد",
  "This code has expired": "انتهت صلاحية هذا الكود",
  "This code has reached its usage limit": "وصل هذا الكود إلى حد الاستخدام",
  "You have already used this code": "لقد استخدمت هذا الكود من قبل",
  "This code does not give a discount on this order":
    "هذا الكود لا يعطي خصمًا على هذا الطلب",
  "We could not check this code. Try again.":
    "تعذّر التحقق من هذا الكود. حاول مرة أخرى.",

  // The courier portal
  "Delivery not found": "التوصيل غير موجود",
  "Delivery not found or not active": "التوصيل غير موجود أو غير نشط",
  "Invalid OTP": "الكود غير صحيح",
  "Invalid Request": "طلب غير صالح",
  "Your account has been deactivated": "تم إيقاف حسابك",
  "Access denied. Delivery partner only.": "تم رفض الوصول. للمندوبين فقط.",
  "Access is deactivated.": "تم إيقاف الوصول.",
};

// The messages that carry a name or a number: they are found by their shape.
// The name stays as the API wrote it (the English name of the product)
const PATTERNS: [RegExp, (match: RegExpMatchArray) => string][] = [
  [
    /^This code needs an order of at least EGP (.+)$/,
    (m) => `هذا الكود يتطلب طلبًا لا يقل عن ${m[1]} ج.م`,
  ],
  [
    /^A card payment cannot be under EGP (.+)\. Pay the rest in cash, or do not use the wallet$/,
    (m) =>
      `لا يمكن أن تقل الدفعة بالبطاقة عن ${m[1]} ج.م. ادفع الباقي نقدًا، أو لا تستخدم المحفظة`,
  ],
  [/^Only (\d+) left of "(.+)"$/, (m) => `متبقي ${m[1]} فقط من «${m[2]}»`],
  [/^"(.+)" was just sold out$/, (m) => `نفد «${m[1]}» للتو`],
  [/^Choose the options of "(.+)"$/, (m) => `اختر خيارات «${m[1]}»`],
  [
    /^The options of "(.+)" changed\. Please add it to your cart again$/,
    (m) => `تغيّرت خيارات «${m[1]}». أضفه إلى سلتك مرة أخرى`,
  ],
  [
    /^Only (\d+) of "(.+)" can still be returned$/,
    (m) => `يمكن إرجاع ${m[1]} فقط من «${m[2]}»`,
  ],
  [/^"(.+)" is already being returned$/, (m) => `«${m[1]}» قيد الإرجاع بالفعل`],
];

// Not a hook: the errors are built inside event handlers, where the language is the one of <html lang>
export function translateApiError(message: string): string {
  if (
    typeof document === "undefined" ||
    document.documentElement.lang !== "ar"
  ) {
    return message;
  }
  const known = AR[message];
  if (known) return known;
  for (const [pattern, translate] of PATTERNS) {
    const match = pattern.exec(message);
    if (match) return translate(match);
  }
  return message;
}
