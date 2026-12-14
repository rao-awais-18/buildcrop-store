export const siteConfig = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1",
  activeNiche: "building_materials",
  brandName: "Hafiz-BuildCrop",
  tagline: "Building Materials & Crop Protection Superstore",
  currency: "Rs.",
  theme: {
    primary: "#15803d",
    primaryDark: "#166534",
    secondary: "#0f172a",
    accent: "#d97706",
  },
  layout: {
    navbarStyle: "classic",
    searchPosition: "catalog",
    heroStyle: "banner",
    gridColumns: 4,
    footerStyle: "columns",
  },
  hero: {
    badge: "Dual-Department Wholesale & Retail Portal",
    title: "Strong Foundations & Healthy Harvests — Delivered Direct",
    subtitle:
      "Order certified OPC Cement, Grade-60 Steel Rebar, and genuine Crop Protection Pesticides & Fertilizers at wholesale rates.",
    ctaText: "Browse Full Catalog",
    bannerImage:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1400",
  },
  commerce: {
    freeShippingThreshold: 100000,
    defaultShippingFee: 5000,
    paymentMethods: ["COD", "JazzCash", "Easypaisa", "BankTransfer"],
    paymentAccounts: {
      JazzCash: {
        bankOrProvider: "JazzCash Merchant Account",
        title: "Hafiz Muhammad Naeem",
        accountNumber: "03062808453",
        instructions: "Send exact order total via JazzCash App/USSD and enter the 11-digit TID below.",
      },
      Easypaisa: {
        bankOrProvider: "Easypaisa Business Account",
        title: "Hafiz Muhammad Naeem",
        accountNumber: "03062808453",
        instructions: "Transfer via EasyPaisa App and enter the Transaction Reference ID below.",
      },
      BankTransfer: {
        bankOrProvider: "Meezan Bank Limited (IBAN)",
        title: "BuildCrop Agro & Builders (Pvt) Ltd",
        accountNumber: "PK36MEZN0001040105982341",
        instructions: "Transfer via Raast / IBFT to the IBAN above and enter your bank reference number.",
      },
    },
    specLabels: ["Brand / Manufacturer", "Grade / Active Ingredient", "Pack Size / Weight", "Origin"],
  },
  contact: {
    phone: "+92 3062808453",
    email: "support@buildcrop.pk",
    address: "Loharan Wali Khui, Pakpattan Road Sahiwal",
  },
};

export const applyThemeVariables = () => {
  const root = document.documentElement;
  root.style.setProperty("--color-primary", siteConfig.theme.primary);
  root.style.setProperty("--color-primary-dark", siteConfig.theme.primaryDark);
  root.style.setProperty("--color-secondary", siteConfig.theme.secondary);
  root.style.setProperty("--color-accent", siteConfig.theme.accent);
  document.title = `${siteConfig.brandName} — ${siteConfig.tagline}`;
};

export default siteConfig;
