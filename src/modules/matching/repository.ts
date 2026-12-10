import "server-only";
import { rpc } from "@/src/core/db";
import type { Availability, Recommendation } from "./types";
export const refreshAvailability = () => rpc<Availability>("refresh_availability");
export const joinWaitlist = () => rpc<{ waiting: true }>("join_waitlist");
export const getRecommendations = () => rpc<Recommendation[]>("get_discovery");
export const refreshRecommendations = () => rpc<Recommendation[]>("refresh_discovery");
