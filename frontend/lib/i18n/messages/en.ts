// English is the source of the dictionary. Arabic (ar.ts) must have exactly the same keys.
// A text with several forms by count is an object with `one` and `other`
export const en = {
  // What client components read. It is sent to the browser: keep it to what they really use
  client: {
    language: {
      targetName: "العربية",
      switchLabel: "Switch the language to Arabic",
    },
    error: {
      title: "Something went wrong",
      text: "We couldn't load this page. Please try again in a moment.",
      retry: "Try again",
    },
    nav: {
      mainLabel: "Main",
      mobileLabel: "Mobile",
      products: "Products",
      deals: "Deals",
      allProducts: "All products",
      flashDeals: "Flash deals",
      categories: "Categories",
      searchLabel: "Search products",
      searchPlaceholder: "Search for products",
      openMenu: "Open menu",
      closeMenu: "Close menu",
      openCart: {
        one: "Open cart, {count} item",
        other: "Open cart, {count} items",
      },
      accountMenu: "Account menu",
      signIn: "Sign in",
      signOut: "Sign out",
      myAccount: "My account",
      myOrders: "My orders",
      myWallet: "My wallet",
      favorites: "Favorites",
      addresses: "Addresses",
      adminDashboard: "Admin dashboard",
    },
    announcement: {
      freeDelivery: "Free delivery on orders over {amount}",
      dismiss: "Dismiss announcement",
    },
    cart: {
      label: "Shopping cart",
      title: "Your cart",
      items: { one: "{count} item", other: "{count} items" },
      closeLabel: "Close cart",
      freeDeliveryGot: "You got free delivery!",
      addMoreForFree: "Add <b>{amount}</b> more for free delivery",
      selectAll: "Select all",
      selectedOf: "{selected} of {total} selected",
      emptyTitle: "Your cart is empty",
      emptyText: "Add something you like.",
      continueShopping: "Continue shopping",
      includeInOrder: "Include {name} in this order",
      decrease: "Decrease quantity of {name}",
      increase: "Increase quantity of {name}",
      noMoreStock: "No more stock available",
      remove: "Remove {name}",
      subtotal: {
        one: "Subtotal ({count} item)",
        other: "Subtotal ({count} items)",
      },
      delivery: "Delivery",
      free: "Free",
      estimatedTax: "Estimated tax",
      total: "Total",
      itemsStay: {
        one: "{count} item stays in your cart for later.",
        other: "{count} items stay in your cart for later.",
      },
      tickItems: "Tick the items you want to buy.",
      selectToCheckout: "Select items to check out",
      proceedToCheckout: "Proceed to checkout",
      checkoutSelected: "Checkout selected ({count})",
    },
    product: {
      outOfStock: "Out of stock",
      onlyLeft: "Only {count} left",
      chooseOptions: "Choose options",
      chooseOptionsAria: "Choose the options of {name}",
      addToCart: "Add to cart",
      addToCartAria: "Add {name} to cart",
      maxInCart: "Max in cart",
    },
  },
  // What server components read. It never reaches the browser as text: the page arrives as HTML
  server: {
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
  },
} as const;
