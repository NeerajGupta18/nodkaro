export const lineAmountPaise = (quantity: number, ratePaise: number) => Math.round(quantity * ratePaise);

export const formatRupees = (paise: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(paise / 100);
