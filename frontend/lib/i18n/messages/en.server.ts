// What server components read. It never reaches the browser as text: the page arrives as HTML
export const enServer = {
  notFound: {
    title: "Page not found",
    text: "The page you are looking for does not exist or has moved.",
    home: "Back to home",
  },
  store: {
    address: "Tanta, Egypt",
    replyHours: "8:00 AM to 8:00 PM (Egypt time)",
  },
  home: {
    hero: {
      eyebrow: "Free delivery on orders over {amount}",
      title: "Everything you need, delivered to your door",
      description:
        "Shop electronics, fashion, home essentials and more. Follow every order live on the map and pay the way you prefer.",
      primaryCta: "Shop now",
      secondaryCta: "See today's deals",
      previewTitle: "Your order is on the way",
      previewArriving: "Arriving in about 12 minutes",
      previewFollow: "Follow your courier live on the map",
      stepPlaced: "Placed",
      stepPacked: "Packed",
      stepOnTheWay: "On the way",
      stepDelivered: "Delivered",
    },
    features: {
      label: "Why shop with us",
      freeDelivery: {
        title: "Free delivery",
        desc: "On orders over {amount}",
      },
      liveTracking: {
        title: "Live tracking",
        desc: "Follow your order on the map",
      },
      secureCheckout: {
        title: "Secure checkout",
        desc: "Pay by card or on delivery",
      },
      verifiedDelivery: {
        title: "Verified delivery",
        desc: "Confirmed with a one-time code",
      },
    },
    categories: {
      title: "Shop by category",
      subtitle: "Find what you need faster",
    },
    deals: {
      title: "Today's deals",
      subtitle: "The biggest price drops right now",
      viewAll: "View all deals",
    },
    popular: {
      title: "Popular products",
      subtitle: "Top rated by our customers",
      empty: "No products yet. Check back soon.",
    },
  },
  product: {
    noneFound: "No products found.",
  },
  footer: {
    brandDescription:
      "Quality products from trusted sellers, delivered fast and tracked live from checkout to your door.",
    contactTitle: "Contact us",
    replies: "Replies {hours}",
    copyright: "© 2026 {name}. A portfolio project by Mahmoud Aldeeb.",
    section: { shop: "Shop", account: "Account", help: "Help" },
    link: {
      allProducts: "All products",
      flashDeals: "Flash deals",
      myAccount: "My account",
      myOrders: "My orders",
      favorites: "Favorites",
      addresses: "Addresses",
      faq: "FAQ",
      contact: "Contact us",
      privacy: "Privacy Policy",
      terms: "Terms of Service",
    },
  },
  common: { viewAll: "View all" },
  breadcrumb: { label: "Breadcrumb", home: "Home" },
  pagination: {
    label: "Pagination",
    previous: "Previous page",
    next: "Next page",
    page: "Page {page}",
  },
  products: {
    title: "Products",
    description:
      "Shop electronics, fashion, home essentials and more with fast delivery.",
    loadError: "We couldn't load the products.",
    clearFilters: "Clear filters",
  },
  catalog: {
    noMatch: "No products match your filters.",
    count: { one: "{count} product", other: "{count} products" },
    pastLast: "There is nothing on this page.",
    firstPage: "Go to the first page",
  },
  deals: {
    title: "Flash deals",
    description: "Limited-time price drops on our best products.",
    text: "Limited-time price drops. When they are gone, they are gone.",
    empty: "No deals right now. Check back soon!",
  },
  search: {
    title: "Search",
    breadcrumb: "Search results",
    resultsFor: "Results for “{term}”",
    noResults: "We couldn't find anything for “{term}”. Try a different word.",
    askTitle: "What are you looking for?",
    askText: "Type a product name in the search box.",
    loadError: "We couldn't load the results.",
  },
  related: {
    title: "You may also like",
    subtitle: "More from {category}",
  },
  productPage: {
    notFound: "Product not found",
    buyOnline: "Buy {name} online.",
  },
  authPages: {
    forgot: "Forgot password",
    reset: "Reset password",
  },
  accountPages: {
    account: "My account",
    addresses: "My addresses",
    wallet: "My wallet",
    favorites: "My favorites",
    orders: "My orders",
    track: "Track your order",
    checkout: "Checkout",
  },
  deliveryPages: {
    title: "Delivery",
    login: "Sign in",
    dashboard: "My deliveries",
  },
  info: {
    updated: "Last updated: {date}",
    demo: "<b>Demo store.</b> This store is a portfolio project. The policies below describe how it is designed to work: no real orders are fulfilled and card payments use the test mode of Stripe.",
  },
  faq: {
    metaTitle: "FAQ",
    metaDescription:
      "Answers about delivery, payment, the store wallet, cancelling and returns.",
    title: "Frequently asked questions",
    intro: "Quick answers about ordering, delivery, refunds and returns.",
    q1: "Where do you deliver, and how long does it take?",
    a1: "We deliver in {cities}. We aim to deliver within {hours} hours of your order.",
    q2: "How much does delivery cost?",
    a2: "Delivery is {fee}, and free when the subtotal of your order is above {threshold}. Tax of {tax} is added at checkout.",
    q3: "How can I pay?",
    a3: "By card, in cash to the courier when the order arrives, or with the balance of your store wallet. The wallet can pay a whole order, or a part of it while you pay the rest by card or in cash. You always choose whether to use it.",
    q4: "What is the store wallet?",
    a4: "It is store credit that you can use only in this store. Money gets into it when a return is refunded to your wallet. You can see the balance and every movement in <wallet>My wallet</wallet>. The wallet cannot be withdrawn as cash.",
    q5: "How do I use a coupon code?",
    a5: "Enter the code in the order summary during checkout, and press Apply. The discount is taken off the items of your order, and delivery and tax are worked out after it. Each code has its own conditions, such as a minimum order or an end date.",
    q6: "Is my card information safe?",
    a6: "You enter your card on the page of Stripe, our payment partner. We never see or store your card details.",
    q7: "Can I choose which items of my cart to order?",
    a7: "Yes. Tick the items you want in your cart. The others stay in your cart for later.",
    q8: "How do I track my order?",
    a8: "Open <orders>My orders</orders> and choose the order. When a courier is on the way, you can follow them live on the map.",
    q9: "How accurate is the arrival time?",
    a9: "While your order is out for delivery, we estimate the arrival time from the live location of your courier and the distance to your address. It is an estimate: roads, traffic and the time to reach your door can change it.",
    q10: "Who can write a review?",
    a10: "Only customers who received a product. After your order is delivered, open the product (or use Rate this product on the order page) to leave a rating and a comment. You can edit or delete your review later.",
    q11: "What is the delivery code?",
    a11: "When a courier is assigned, a 6-digit code appears on your order page. Give it to the courier only when the order is at your door. It proves the order reached the right person.",
    q12: "Can I cancel an order?",
    a12: "Yes, from the order page, until the order is packed. What you paid by card is refunded in full to the card (banks usually take 5 to 10 business days to show it), and what your wallet paid goes back to your wallet at once.",
    q13: "I paid by card, but my order still says it is confirming the payment.",
    a13: "This usually takes a few seconds. If it takes longer, wait a few minutes and press Check again on the order page. If nothing changes, contact us with your order number.",
    q14: "What if an item sells out after I pay?",
    a14: "We cancel the order automatically and give back everything you paid: the card part to your card, and the wallet part to your wallet.",
    q15: "Can I return an item?",
    a15: "Yes, if it has a manufacturing defect. From the order page, after the order is delivered, press Return a defective item, choose the items and describe the defect. You can ask within {days} days of the delivery. The store looks at every request, and when it approves one, it tells you how to send the item back. The cost of sending it back is yours. To exchange an item, return it and order the one you want. Items without a manufacturing defect are not covered by returns: contact us if you have a problem with an order.",
    q16: "Where does my refund go?",
    a16: "If you paid by card, the refund goes back to the card. If you paid in cash, you choose: your store wallet (available as soon as the store receives the items), your mobile wallet, or InstaPay. If your wallet paid a part of the order, that part always goes back to your wallet first. Delivery is not refunded.",
    q17: "How long does a refund take?",
    a17: "The money is sent when the store receives the returned items. A refund to your wallet is available at once. A refund to a card usually takes 5 to 10 business days to show, and one to a mobile wallet or InstaPay can take a few days.",
    q18: "I forgot my password, or I signed up with Google.",
    a18: "Use Forgot password on the sign-in page. If you signed up with Google, you can also add a password in <account>My account</account>. If an account that had a password is linked to Google by signing in with Google, the old password is removed: use Forgot password to set a new one.",
    q19: "How can I contact you?",
    a19: "Visit the <contact>contact page</contact>, or write to <mail>{email}</mail>. We reply {replyHours}.",
  },
  contact: {
    metaTitle: "Contact us",
    metaDescription: "How to reach the store.",
    title: "Contact us",
    intro: "Write or call us. We reply during the hours below.",
    email: "Email",
    phone: "Phone",
    basedIn: "Based in",
    replyHours: "Reply hours",
    deliverIn: "We deliver in",
    beforeTitle: "Before you write",
    before:
      "Your answer may be in the <faq>FAQ</faq>. If you write about an order, include its number (the code that starts with # on the order page).",
  },
  terms: {
    metaTitle: "Terms of Service",
    metaDescription: "The rules for using {name} and placing an order.",
    title: "Terms of Service",
    intro:
      "These terms apply when you use the {name} website and place an order. By creating an account or placing an order, you agree to them.",
    sAbout: "About the store",
    about: "{name} is run by Mahmoud Aldeeb from {address}.",
    sAccount: "Your account",
    account1: "Give correct information and keep your password private.",
    account2: "You are responsible for what happens under your account.",
    account3: "We may suspend an account that is used to abuse the store.",
    sPrices: "Products and prices",
    prices1: "Prices are in US dollars (USD).",
    prices2:
      "At checkout we add tax of {tax} and a delivery fee of {fee}. Delivery is free when the subtotal of the order is above {threshold}.",
    prices3:
      "Prices and stock can change. The price you see when you place the order is the price you pay.",
    prices4:
      "A coupon code takes money off the items of an order. Each code has its own conditions, such as a minimum order, dates or a limit of uses. Delivery and tax are worked out after the discount. When you cancel an order, the use of its coupon is given back.",
    sOrders: "Orders and payment",
    orders1:
      "You can pay by card (through Stripe), in cash to the courier when the order arrives, or with your store wallet. The wallet can pay a whole order, or a part of it while you pay the rest by card or in cash. You choose whether to use it on every order.",
    orders2:
      "A cash order, or an order the wallet pays in full, is confirmed when you place it. A card order is confirmed when Stripe confirms your payment.",
    orders3: "We need your phone number so the courier can reach you.",
    orders4:
      "If an item sells out, or your wallet balance is no longer enough, before the payment of a card order is confirmed, we cancel the order automatically and refund what you paid.",
    sWallet: "Store wallet",
    wallet1:
      "The store wallet is store credit in US dollars. You can use it only in this store, and it cannot be withdrawn as cash.",
    wallet2:
      "Money gets into your wallet when you choose to have a refund sent to it, and when what your wallet paid for an order is given back. Every movement is shown in My wallet.",
    wallet3:
      "The wallet is never used unless you choose to use it at checkout.",
    sDelivery: "Delivery",
    delivery1: "We deliver in {cities}.",
    delivery2: "We aim to deliver within {hours} hours of your order.",
    delivery3:
      "When a courier is assigned, a 6-digit delivery code appears on your order page. Give it to the courier only when the order is at your door.",
    delivery4:
      "For an order you pay partly with your wallet, the courier collects only the rest in cash.",
    sCancel: "Cancelling an order",
    cancel1: "You can cancel from My orders until the order is packed.",
    cancel2:
      "What you paid by card is refunded in full to the card you paid with. Banks usually take 5 to 10 business days to show the refund.",
    cancel3: "What your store wallet paid goes back to your wallet at once.",
    cancel4: "After the order is packed, contact us at {email} or {phone}.",
    sReturns: "Returns and refunds",
    returns1:
      "After an order is delivered, you can ask to return an item that has a manufacturing defect, within {days} days of the delivery. Do it from the order page: choose the items, how many, and describe the defect.",
    returns2:
      "The store looks at every request. When it approves one, it tells you how to send the item back. The cost of sending it back is yours. The refund is sent when the store receives the item. If the item does not arrive in good order, or the defect is not confirmed, the store may refuse the return and tells you why.",
    returns3:
      "Items without a manufacturing defect are not covered by returns. Contact us if you have a problem with an order.",
    returns4:
      "You get the price of the items you return, with their share of the tax and of any discount. Delivery is not refunded.",
    returns5:
      "A card payment is refunded to the card. For a cash order you choose where the refund goes: your store wallet (available as soon as the store receives the item), your mobile wallet, or InstaPay. A refund to a mobile wallet or InstaPay can take a few days.",
    returns6:
      "If your wallet paid a part of the order, that part goes back to your wallet first, and the rest goes where the payment came from or where you chose.",
    returns7: "To exchange an item, return it and order the one you want.",
    sReviews: "Reviews",
    reviews1:
      "Only a customer who received a product can review it, once for each product. You can edit or delete your review at any time.",
    reviews2:
      "A review must be honest and about the product. Do not post insults, personal data, advertising or anything unlawful.",
    reviews3:
      "A review is shown with your first name and the first letter of your last name.",
    reviews4:
      "We may hide or delete a review that breaks these rules. We do not remove a review only because it is negative.",
    sUsing: "Using the site",
    using:
      "Do not try to break, overload or misuse the site or the accounts of other people.",
    sChanges: "Changes and availability",
    changes:
      "The site is provided as it is. It can change or be offline from time to time, and we may update these terms. The date at the top of the page shows the last change.",
    sContact: "Contact",
    contact: "<mail>{email}</mail> or <tel>{phone}</tel>, {replyHours}.",
  },
  privacy: {
    metaTitle: "Privacy Policy",
    metaDescription: "What {name} collects, why, and who else sees it.",
    title: "Privacy Policy",
    intro:
      "This page explains what {name} collects when you use the store, why, and who else sees it.",
    sCollect: "What we collect",
    c1: "<b>Your account:</b> your name, email address and phone number. Your password is stored only as a one-way hash, which we cannot read. If you sign in with Google, Google tells us your name, email address and profile picture (never your Google password).",
    c2: "<b>Delivery addresses:</b> the street, city and area you type, and the position you pick on the map.",
    c3: "<b>Your orders:</b> the items, prices, payment method, status and refund status of each order, and the 6-digit delivery code.",
    c4: "<b>The location of the courier:</b> while your order is on its way, the phone of the courier shares its position about every 10 seconds, so you can follow it on the map.",
    c5: "<b>Technical data:</b> your IP address is used for a few minutes to limit repeated requests, which protects the store from abuse. When something breaks on our server, an error report is sent to us with technical details. It leaves out passwords, cookies and sign-in tokens.",
    c6: "<b>On your device:</b> your sign-in, your cart and a few display choices are saved in the local storage of your browser. We do not use advertising or analytics trackers.",
    c7: "<b>Your reviews:</b> the rating and comment you write about a product you received. A review is public: it is shown with your first name and the first letter of your last name, never your email address or your phone number. You can edit or delete it at any time, and we may hide or remove a review that breaks the rules.",
    sUse: "How we use it",
    u1: "To take, prepare, deliver and refund your orders.",
    u2: "To let the courier of your order reach you: the courier sees your name, delivery address and phone number.",
    u3: "To email you about your account and your orders, such as an order confirmation or a password reset link. We do not send promotional emails.",
    u4: "To keep the store secure and to fix errors.",
    useNote: "We do not sell your information.",
    sOthers: "Who else handles it",
    othersIntro:
      "These services work for us, and each one only sees what it needs:",
    o1: "<b>Stripe</b> takes card payments. Your card details go straight to Stripe: we never see or store them.",
    o2: "<b>Neon</b> hosts our database and <b>Vercel</b> hosts the website.",
    o3: "<b>Brevo</b> sends our emails.",
    o4: "<b>Cloudinary</b> stores product images (no customer data).",
    o5: "<b>Inngest</b> runs background tasks, such as the email after an order.",
    o6: "<b>Upstash</b> keeps the short-lived counters that limit repeated requests.",
    o7: "<b>Sentry</b> receives the error reports.",
    o8: "<b>Google</b> is involved only if you choose Sign in with Google.",
    o9: "<b>OpenStreetMap</b> provides the map pictures. They load from its servers, so it sees your IP address when you open a map.",
    sChoices: "Your choices",
    ch1: "You can change your phone number and add a password in My account, and manage your addresses in Addresses.",
    ch2: "When you reset your password, your other devices are signed out.",
    ch3: "To correct or delete your data, email {email}. We handle these requests by hand.",
    sSecurity: "Security",
    security:
      "The site uses HTTPS, passwords are stored as hashes, and repeated sign-in attempts are limited. No online service is perfectly secure, so we cannot promise absolute security.",
    sChangesContact: "Changes and contact",
    changesContact:
      "When this policy changes, we update the date at the top of the page. Questions? Write to <mail>{email}</mail>.",
  },
} as const;
