import {
  CarrierCode,
  DeliveryZone,
  ServiceabilityQuote,
} from "@/types/commerce";
import { FREE_SHIPPING_THRESHOLD } from "@/data/products";
import {
  ZONE_TRANSIT_DAYS,
  calculateDynamicEdd,
} from "@/lib/shipping/eddCalculator";

export const COD_MAX_ORDER_VALUE = 2500;
export const STANDARD_SHIPPING_FEE = 79;
export const REMOTE_SHIPPING_FEE = 119;
export const STANDARD_COD_FEE = 49;

interface PostalRegionMeta {
  city: string;
  state: string;
  zone: DeliveryZone;
  recommendedCarrier: CarrierCode;
  recommendedCarrierLabel: string;
}

const METRO_PREFIX_3: Record<string, { city: string; state: string }> = {
  "110": { city: "New Delhi", state: "Delhi" },
  "122": { city: "Gurugram", state: "Haryana" },
  "201": { city: "Noida", state: "Uttar Pradesh" },
  "380": { city: "Ahmedabad", state: "Gujarat" },
  "400": { city: "Mumbai", state: "Maharashtra" },
  "411": { city: "Pune", state: "Maharashtra" },
  "700": { city: "Kolkata", state: "West Bengal" },
};

const SOUTH_METRO_PREFIX_3: Record<string, { city: string; state: string }> = {
  "500": { city: "Hyderabad", state: "Telangana" },
  "560": { city: "Bengaluru", state: "Karnataka" },
  "570": { city: "Mysuru", state: "Karnataka" },
  "682": { city: "Kochi", state: "Kerala" },
  "695": { city: "Thiruvananthapuram", state: "Kerala" },
  "530": { city: "Visakhapatnam", state: "Andhra Pradesh" },
};

const TN_CITY_PREFIX_3: Record<string, string> = {
  "600": "Chennai",
  "605": "Puducherry",
  "620": "Tiruchirappalli",
  "625": "Madurai",
  "627": "Tirunelveli",
  "636": "Salem",
  "641": "Coimbatore",
  "624": "Dindigul",
  "632": "Vellore",
};

function resolveIndianPincodeRegion(pincode: string): PostalRegionMeta {
  const p2 = Number(pincode.slice(0, 2));
  const p3 = pincode.slice(0, 3);

  // Island & Remote High-Altitude Postal Prefixes
  if (p3 === "744") {
    return {
      city: "Port Blair",
      state: "Andaman & Nicobar Islands",
      zone: "REMOTE",
      recommendedCarrier: "DELHIVERY",
      recommendedCarrierLabel: "Delhivery Air Connect",
    };
  }
  if (pincode.startsWith("68255")) {
    return {
      city: "Kavaratti",
      state: "Lakshadweep",
      zone: "REMOTE",
      recommendedCarrier: "DELHIVERY",
      recommendedCarrierLabel: "Delhivery Island Air",
    };
  }
  if (p3 === "194" || (p2 >= 79 && p2 <= 79)) {
    return {
      city: p3 === "194" ? "Leh" : "North-East Hill Circle",
      state: p3 === "194" ? "Ladakh" : "North-East India",
      zone: "REMOTE",
      recommendedCarrier: "DELHIVERY",
      recommendedCarrierLabel: "Delhivery Air Surface",
    };
  }

  // Tamil Nadu & Puducherry (60xxxx – 64xxxx)
  if (p2 >= 60 && p2 <= 64) {
    return {
      city: TN_CITY_PREFIX_3[p3] ?? "Tamil Nadu Circle",
      state: p3 === "605" ? "Puducherry" : "Tamil Nadu",
      zone: "LOCAL_TN",
      recommendedCarrier: "DELHIVERY",
      recommendedCarrierLabel: "Delhivery Priority Surface",
    };
  }

  // South Metros
  if (SOUTH_METRO_PREFIX_3[p3]) {
    const match = SOUTH_METRO_PREFIX_3[p3];
    return {
      city: match.city,
      state: match.state,
      zone: "SOUTH_METRO",
      recommendedCarrier: "DELHIVERY",
      recommendedCarrierLabel: "Delhivery Express",
    };
  }

  // National Metros
  if (METRO_PREFIX_3[p3]) {
    const match = METRO_PREFIX_3[p3];
    return {
      city: match.city,
      state: match.state,
      zone: "METRO",
      recommendedCarrier: "BLUEDART",
      recommendedCarrierLabel: "Delhivery / Blue Dart Air",
    };
  }

  // State mapping by 2-digit postal circle
  let state = "India";
  let city = "District Hub";
  let zone: DeliveryZone = "REST_OF_INDIA";

  if (p2 >= 67 && p2 <= 69) {
    state = "Kerala";
    city = "Kerala Circle";
    zone = "SOUTH_METRO";
  } else if (p2 >= 56 && p2 <= 59) {
    state = "Karnataka";
    city = "Karnataka Circle";
    zone = "SOUTH_METRO";
  } else if (p2 >= 50 && p2 <= 53) {
    state = p2 === 50 ? "Telangana" : "Andhra Pradesh";
    city = `${state} Circle`;
    zone = "SOUTH_METRO";
  } else if (p2 >= 40 && p2 <= 44) {
    state = "Maharashtra";
    city = "Maharashtra Circle";
  } else if (p2 >= 36 && p2 <= 39) {
    state = "Gujarat";
    city = "Gujarat Circle";
  } else if (p2 >= 30 && p2 <= 34) {
    state = "Rajasthan";
    city = "Rajasthan Circle";
  } else if (p2 >= 20 && p2 <= 28) {
    state = "Uttar Pradesh";
    city = "UP Circle";
  } else if (p2 >= 14 && p2 <= 16) {
    state = "Punjab & Chandigarh";
    city = "Punjab Circle";
  } else if (p2 >= 12 && p2 <= 13) {
    state = "Haryana";
    city = "Haryana Circle";
  } else if (p2 === 17) {
    state = "Himachal Pradesh";
    city = "Shimla / HP Circle";
  } else if (p2 >= 18 && p2 <= 19) {
    state = "Jammu & Kashmir";
    city = "J&K Circle";
  } else if (p2 >= 45 && p2 <= 49) {
    state = "Madhya Pradesh & Chhattisgarh";
    city = "Central Circle";
  } else if (p2 >= 70 && p2 <= 74) {
    state = "West Bengal";
    city = "Bengal Circle";
  } else if (p2 >= 75 && p2 <= 77) {
    state = "Odisha";
    city = "Odisha Circle";
  } else if (p2 === 78) {
    state = "Assam";
    city = "Guwahati / Assam Circle";
  } else if (p2 >= 80 && p2 <= 85) {
    state = "Bihar & Jharkhand";
    city = "Eastern Circle";
  }

  return {
    city,
    state,
    zone,
    recommendedCarrier: "DELHIVERY",
    recommendedCarrierLabel: "Delhivery National Surface",
  };
}

export function isValidIndianPincode(pincode: string): boolean {
  return /^[1-9][0-9]{5}$/.test(pincode.trim());
}

export async function evaluatePincodeServiceability(
  rawPincode: string,
  orderAmountInr: number = 1850,
  referenceDate: Date = new Date()
): Promise<ServiceabilityQuote> {
  const pincode = rawPincode.trim();
  const valid = isValidIndianPincode(pincode);

  if (!valid) {
    const fallbackEdd = calculateDynamicEdd("REST_OF_INDIA", referenceDate);
    return {
      pincode,
      valid: false,
      serviceable: false,
      city: "",
      state: "",
      zone: "REST_OF_INDIA",
      zoneLabel: "Invalid 6-digit Pincode",
      codAvailable: false,
      prepaidOnlyReason: "Please enter a valid 6-digit Indian postal pincode.",
      recommendedCarrier: "DELHIVERY",
      recommendedCarrierLabel: "Delhivery",
      shippingFee: STANDARD_SHIPPING_FEE,
      codFee: STANDARD_COD_FEE,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      edd: fallbackEdd,
    };
  }

  let region = resolveIndianPincodeRegion(pincode);
  let serviceable = true;
  let liveCodSupported = region.zone !== "REMOTE";

  // Optional live Delhivery Pincode API verification when token is configured
  if (process.env.DELHIVERY_API_TOKEN) {
    try {
      const baseUrl =
        process.env.DELHIVERY_BASE_URL || "https://track.delhivery.com";
      const res = await fetch(
        `${baseUrl}/c/api/pin-codes/json/?filter_codes=${pincode}`,
        {
          headers: {
            Authorization: `Token ${process.env.DELHIVERY_API_TOKEN}`,
          },
          cache: "no-store",
        }
      );
      if (res.ok) {
        const data = (await res.json()) as {
          delivery_codes?: Array<{
            postal_code?: {
              city?: string;
              state_code?: string;
              cod?: string;
              pre_paid?: string;
            };
          }>;
        };
        const postal = data.delivery_codes?.[0]?.postal_code;
        if (!postal) {
          serviceable = false;
        } else {
          if (postal.city) {
            region = { ...region, city: postal.city };
          }
          liveCodSupported = postal.cod === "Y" && region.zone !== "REMOTE";
          serviceable = postal.pre_paid === "Y" || postal.cod === "Y";
        }
      }
    } catch {
      // Gracefully retain deterministic postal circle evaluation
    }
  }

  let codAvailable = serviceable && liveCodSupported;
  let prepaidOnlyReason: string | null = null;

  if (!serviceable) {
    codAvailable = false;
    prepaidOnlyReason =
      "This pincode is temporarily unserviceable by standard surface couriers.";
  } else if (region.zone === "REMOTE") {
    codAvailable = false;
    prepaidOnlyReason =
      "Remote & island postal zones are fulfilled as Prepaid Only for priority air/surface handover.";
  } else if (orderAmountInr > COD_MAX_ORDER_VALUE) {
    codAvailable = false;
    prepaidOnlyReason = `Orders above ₹${COD_MAX_ORDER_VALUE.toLocaleString(
      "en-IN"
    )} include complimentary insured dispatch and are available as Prepaid Only.`;
  }

  const baseShipping =
    region.zone === "REMOTE" ? REMOTE_SHIPPING_FEE : STANDARD_SHIPPING_FEE;
  const shippingFee =
    orderAmountInr >= FREE_SHIPPING_THRESHOLD ? 0 : baseShipping;

  const edd = calculateDynamicEdd(region.zone, referenceDate);

  return {
    pincode,
    valid: true,
    serviceable,
    city: region.city,
    state: region.state,
    zone: region.zone,
    zoneLabel: ZONE_TRANSIT_DAYS[region.zone].label,
    codAvailable,
    prepaidOnlyReason,
    recommendedCarrier: region.recommendedCarrier,
    recommendedCarrierLabel: region.recommendedCarrierLabel,
    shippingFee,
    codFee: codAvailable ? STANDARD_COD_FEE : 0,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    edd,
  };
}
