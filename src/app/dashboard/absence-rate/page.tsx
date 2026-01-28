'use client';

import { AbsenceEvaluationDashboard } from '@/components/dashboard/absence/absence-evaluation';
import { useAuth } from "@/components/auth/auth-provider";
import { getFilteredData, users, timeEntries, requests } from "@/lib/data";

export default function AbsenceRatePage() {
    const { currentUser } = useAuth();
    
    if (!currentUser || currentUser.role === 'COLLABORATEUR') {
        // Or show an access denied message
        return null;
    }

    // Admins/Managers see data for all users, specific managers for their team.
    const { users: filteredUsers, timeEntries: filteredTimeEntries, requests: filteredRequests } = getFilteredData(currentUser);

    const dataUsers = currentUser.role === 'ADMIN' ? users : [currentUser, ...filteredUsers];

    return (
        <div className="space-y-6">
            <AbsenceEvaluationDashboard 
                users={dataUsers}
                timeEntries={timeEntries}
                requests={requests}
            />
        </div>
    );
}
