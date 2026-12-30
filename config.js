/**
 * BiteWise — Early Access Waitlist Configuration
 *
 * Modes:
 * - "preview": Client-side simulation with zero network requests.
 * - "live":    Submits JSON POST requests to `waitlistEndpoint`.
 *
 * Supported URL parameters:
 * - ?plan=a | ?plan=b
 * - utm_source, utm_medium, utm_campaign
 */
window.BITEWISE_CONFIG = {
  mode: "live",
  waitlistEndpoint: "https://formspree.io/f/moewrona",
  defaultPlanVariant: "a",

  pricingVariants: {
    a: {
      code: "a",
      label: "Plan A · Founding Rate",
      testPurpose: "Founding member pricing option ($29.99/yr).",
      freeTierNote: "Free tier: 5 full scans/month + 10 Safe Pantry slots + 3-Bite check-in.",
      monthly: {
        id: "plan_a_monthly",
        name: "Monthly Pass",
        price: "$4.99",
        period: "/ month",
        subtext: "Flexible month-to-month · Cancel anytime in iOS Settings",
        choiceLabel: "Monthly ($4.99/mo)"
      },
      annual: {
        id: "plan_a_annual",
        name: "Annual Founding Pass",
        badge: "Founding Rate · Save 50%",
        price: "$29.99",
        period: "/ year",
        subtext: "Just $2.50/month · Includes 7-day free trial at launch",
        choiceLabel: "Annual Founding Rate ($29.99/yr — $2.50/mo)"
      }
    },
    b: {
      code: "b",
      label: "Plan B · Early-Bird Rate",
      testPurpose: "Early-bird pricing option ($39.99/yr).",
      freeTierNote: "Free tier: 5 full scans/month + 10 Safe Pantry slots + 3-Bite check-in.",
      monthly: {
        id: "plan_b_monthly",
        name: "Monthly Pass",
        price: "$6.99",
        period: "/ month",
        subtext: "Flexible month-to-month · Cancel anytime in iOS Settings",
        choiceLabel: "Monthly ($6.99/mo)"
      },
      annual: {
        id: "plan_b_annual",
        name: "Annual Early-Bird Pass",
        badge: "Early-Bird Rate · Save 52%",
        price: "$39.99",
        period: "/ year",
        subtext: "Just $3.33/month · Includes 7-day free trial at launch",
        choiceLabel: "Annual Early-Bird Rate ($39.99/yr — $3.33/mo)"
      }
    }
  },

  utmParams: ["utm_source", "utm_medium", "utm_campaign"],

  privacyNote:
    "Privacy-first early access: zero cookies, zero third-party tracking scripts. Email is optional—leave it only if you want an iPhone TestFlight beta invite.",

  analyticsHook: null
};
