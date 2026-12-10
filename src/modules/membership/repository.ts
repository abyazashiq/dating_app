import "server-only";
import { createClient } from "@/lib/supabase/server";
import { AppError } from "@/src/core/errors";
import { rpc } from "@/src/core/db";
import type { Plan, Order, Balance } from "./types";

export async function listPlans(): Promise<Plan[]> {
  const db = await createClient();
  const { data, error } = await db.from("plans").select("id,version,name,amount_paise,credits,active_days").eq("active", true);
  if (error) throw new AppError("DEPENDENCY_UNAVAILABLE", "Membership plans are unavailable.", 503);
  return data ?? [];
}
export async function getOrder(id: string): Promise<Order> {
  const db = await createClient();
  const { data, error } = await db.from("orders").select("id,plan_id,amount_paise,credits,status,simulated,created_at").eq("id", id).single();
  if (error || !data) throw new AppError("NOT_FOUND", "This receipt is unavailable.", 404);
  return data as Order;
}
export async function getBalance(): Promise<Balance> { return rpc<Balance>("membership_balance"); }
export async function createOrder(planId: string, requestKey: string): Promise<Order> {
  return rpc<Order>("create_demo_order", { p_plan_id: planId, p_request_key: requestKey });
}
export async function completeOrder(orderId: string, requestKey: string): Promise<Order> {
  return rpc<Order>("pay_demo_order", { p_order_id: orderId, p_request_key: requestKey });
}
export async function cancelOrder(orderId: string): Promise<Order> {
  return rpc<Order>("cancel_demo_order", { p_order_id: orderId });
}
