import { apiRequest } from './apiClient';

export type AgentAssignment = {
  id: string;
  parcelId: string;
  trackingId: string;
  parcelStatus: 'ORDER_CONFIRMED' | 'PICKED_UP' | 'IN_TRANSIT' | 'REACHED_DESTINATION_HUB' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
  assignmentStatus: 'ASSIGNED' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED';
  bookingId: string | null;
  createdAt: string;
};

export async function getAgentAssignments(): Promise<AgentAssignment[]> {
  return apiRequest<AgentAssignment[]>('/api/agent/assignments', { authenticated: true });
}

export async function acceptAgentAssignment(assignmentId: string): Promise<AgentAssignment> {
  return apiRequest<AgentAssignment>(
    `/api/agent/assignments/${encodeURIComponent(assignmentId)}/accept`,
    { method: 'PATCH', authenticated: true },
  );
}

export async function rejectAgentAssignment(assignmentId: string): Promise<AgentAssignment> {
  return apiRequest<AgentAssignment>(
    `/api/agent/assignments/${encodeURIComponent(assignmentId)}/reject`,
    { method: 'PATCH', authenticated: true },
  );
}

export async function deliverAgentAssignment(assignmentId: string): Promise<AgentAssignment> {
  return apiRequest<AgentAssignment>(
    `/api/agent/assignments/${encodeURIComponent(assignmentId)}/delivered`,
    { method: 'PATCH', authenticated: true },
  );
}
