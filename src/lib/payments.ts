/**
 * Payment architecture placeholder. Zarifa currently connects buyers and
 * sellers who settle payment directly. When an M-Pesa (Daraja STK Push)
 * gateway is connected and tested, implement PaymentProvider and set
 * MPESA_ENABLED=true. Until then no page claims online payment works.
 */
export interface PaymentProvider {
  id: "mpesa";
  requestPayment(input: { phone: string; amount: number; reference: string }): Promise<{ checkoutId: string }>;
  verify(checkoutId: string): Promise<"pending" | "paid" | "failed">;
}

export const PAYMENTS_ENABLED = process.env.MPESA_ENABLED === "true";
export const paymentProvider: PaymentProvider | null = null;
