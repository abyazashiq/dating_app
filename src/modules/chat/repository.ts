import "server-only";
import { rpc } from "@/src/core/db";
import { createClient } from "@/lib/supabase/server";
import { AppError } from "@/src/core/errors";
import type { Message, Notification } from "./types";
export const getMessages = (connectionId: string, beforeTime?: string, beforeId?: string) =>
  rpc<Message[]>("get_messages", { p_connection_id: connectionId, p_before_time: beforeTime ?? null, p_before_id: beforeId ?? null });
export const getMessagesAfter = (connectionId: string, afterTime: string, afterId: string) =>
  rpc<Message[]>("get_messages_after", { p_connection_id: connectionId, p_after_time: afterTime, p_after_id: afterId });
export const sendMessage = (connectionId: string, clientMessageId: string, body: string) =>
  rpc<Message>("send_message", { p_connection_id: connectionId, p_client_message_id: clientMessageId, p_body: body });
export async function getNotifications(): Promise<Notification[]> {
  const db = await createClient();
  const { data, error } = await db.from("notifications").select("id,category,entity_id,read_at,created_at").order("created_at", { ascending: false }).limit(50);
  if (error) throw new AppError("DEPENDENCY_UNAVAILABLE", "Your notifications could not be loaded.", 503);
  return data ?? [];
}
export const readNotification = (id: string) => rpc("read_notification", { p_notification_id: id });
