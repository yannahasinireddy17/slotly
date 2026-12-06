export type UserRole = 'customer' | 'delivery-agent';

let selectedRole: UserRole | undefined;

export function setSelectedRole(role: UserRole) {
  selectedRole = role;
}

export function getSelectedRole() {
  return selectedRole;
}

export function clearSelectedRole() {
  selectedRole = undefined;
}
