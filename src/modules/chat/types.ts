export type Message = { id: string; connection_id: string; sender_id: string | null; client_message_id: string; body: string; kind: string; related_round_id: string | null; created_at: string; is_own?: boolean };
export type Notification = { id: string; category: string; entity_id: string | null; read_at: string | null; created_at: string };
