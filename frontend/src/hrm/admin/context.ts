// The signed-in staff member and dropdown data, shared by the HRM admin screens.
import { createContext, useContext } from 'react';

export type Staff = {
  actor: { name: string; employeeId: number; role: string; permissions: string[] };
  roles: Record<string, string[]>; modules: string[]; actions: string[];
  options: { employmentTypes: string[]; workModes: string[]; statuses: string[]; documentKinds: string[] };
  lookups: { departments: any[]; designations: any[]; shifts: any[]; leaveTypes: any[]; employees: any[] };
  reloadLookups: () => void;
  base: string;
};
export const StaffContext = createContext<Staff>(null!);
export const useStaff = () => {
  const s = useContext(StaffContext);
  const can = (p: string) => s.actor.permissions.includes('*') || s.actor.permissions.includes(p);
  const departmentOptions = s.lookups.departments.filter(d => d.active).map(d => [d.id, d.name] as [number, string]);
  const employeeOptions = s.lookups.employees.map(e => [e.id, `${e.code} · ${e.full_name}`] as [number, string]);
  return { ...s, can, departmentOptions, employeeOptions };
};
