export type Plan = { id: string; version: number; name: string; amount_paise: number; credits: number; active_days: number };
export type Order = { id: string; plan_id: string; amount_paise: number; credits: number; status: "pending" | "succeeded" | "cancelled"; simulated: true; created_at: string };
export type Balance = { available: number; reserved: number; consumed: number };
export type PaymentResult = { provider: "demo"; orderId: string; status: "succeeded"; providerReference: string; simulated: true };
export interface PaymentProvider {
  createOrder(input: { orderId: string; amountPaise: number; currency: "INR" }): Promise<{ provider: "demo"; orderId: string; simulated: true }>;
  completeDemo(input: { orderId: string; actorId: string; idempotencyKey: string }): Promise<PaymentResult>;
}
