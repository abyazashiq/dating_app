import "server-only";
import { assertEvaluationConfig } from "@/src/core/config";
import * as repository from "./repository";
import type { PaymentProvider, PaymentResult } from "./types";
import { requireActor } from "@/src/core/auth";
import { recomputeMatches } from "@/src/modules/matching";

export class DemoPaymentProvider implements PaymentProvider {
  async createOrder(input: { orderId: string; amountPaise: number; currency: "INR" }) {
    assertEvaluationConfig();
    return { provider: "demo" as const, orderId: input.orderId, simulated: true as const };
  }
  async completeDemo(input: { orderId: string; actorId: string; idempotencyKey: string }): Promise<PaymentResult> {
    assertEvaluationConfig();
    await recomputeMatches(await requireActor());
    // Caller identity is independently determined by auth.uid() inside SQL.
    const order = await repository.completeOrder(input.orderId, input.idempotencyKey);
    return { provider: "demo", orderId: order.id, status: "succeeded", providerReference: `demo:${order.id}`, simulated: true };
  }
}
export const membership = {
  ...repository,
  async createOrder(planId: string, requestKey: string) {
    assertEvaluationConfig();
    await recomputeMatches(await requireActor());
    return repository.createOrder(planId, requestKey);
  },
};
