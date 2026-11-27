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
} as const;
