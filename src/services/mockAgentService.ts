import { getSelectedRole } from './mockRoleService';
import { updateDemoParcelStatus } from './mockParcelService';

export type AgentAssignment = {
  id: string;
  trackingId: string;
  recipient: string;
  address: string;
  slot: string;
  deliveryPreference: string;
  status: 'pending' | 'accepted' | 'delivered' | 'rejected';
};

type AssignmentResult =
  | { success: true; assignments: AgentAssignment[] }
  | { success: false; message: string };

const assignments: AgentAssignment[] = [
  {
    id: 'assignment-1',
    trackingId: 'SLY-2849-103',
    recipient: 'Jordan Davis',
    address: '24 Park Avenue, Downtown',
    slot: 'Tomorrow, 10:00 AM - 12:00 PM',
    deliveryPreference: 'Call on arrival',
    status: 'pending',
  },
  {
    id: 'assignment-2',
    trackingId: 'SLY-7712-448',
    recipient: 'Casey Morgan',
    address: '81 Lake Street, Midtown',
    slot: 'Friday, 2:00 PM - 4:00 PM',
    deliveryPreference: 'Leave with concierge',
    status: 'accepted',
  },
  {
    id: 'assignment-3',
    trackingId: 'SLY-6291-882',
    recipient: 'Taylor Reed',
    address: '9 Cedar Lane, Westside',
    slot: 'Completed today',
    deliveryPreference: 'Hand directly to recipient',
    status: 'delivered',
  },
];

export function getAgentAssignments(): AgentAssignment[] {
  return assignments.map((assignment) => ({ ...assignment }));
}

export function acceptAgentAssignment(assignmentId: string): AssignmentResult {
  if (getSelectedRole() !== 'delivery-agent') {
    return { success: false, message: 'Only a delivery-agent session can accept assignments.' };
  }
  const assignment = assignments.find((item) => item.id === assignmentId);
  if (!assignment || assignment.status !== 'pending') {
    return { success: false, message: 'This delivery request is no longer available.' };
  }

  assignment.status = 'accepted';
  return { success: true, assignments: getAgentAssignments() };
}

export function markAgentAssignmentDelivered(assignmentId: string): AssignmentResult {
  if (getSelectedRole() !== 'delivery-agent') {
    return { success: false, message: 'Only a delivery-agent session can update deliveries.' };
  }
  const assignment = assignments.find((item) => item.id === assignmentId);
  if (!assignment || assignment.status !== 'accepted') {
    return { success: false, message: 'Accept the delivery request before marking it delivered.' };
  }

  if (!updateDemoParcelStatus(assignment.trackingId, 'Delivered')) {
    return { success: false, message: 'The parcel record could not be updated.' };
  }

  assignment.status = 'delivered';
  return { success: true, assignments: getAgentAssignments() };
}

export function rejectAgentAssignment(assignmentId: string): AssignmentResult {
  if (getSelectedRole() !== 'delivery-agent') {
    return { success: false, message: 'Only a delivery-agent session can reject assignments.' };
  }
  const assignment = assignments.find((item) => item.id === assignmentId);
  if (!assignment || assignment.status !== 'pending') {
    return { success: false, message: 'This delivery request is no longer available.' };
  }

  assignment.status = 'rejected';
  return { success: true, assignments: getAgentAssignments() };
}
