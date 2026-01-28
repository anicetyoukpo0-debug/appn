
import { Badge } from "@/components/ui/badge";
import type { UserRole } from "@/lib/types";

export const RoleBadge = ({ role }: { role: UserRole }) => {
  const variants: Record<UserRole, 'destructive' | 'default' | 'secondary' | 'outline'> = {
    'ADMIN': 'destructive',
    'MANAGER': 'default',
    'COLLABORATEUR': 'secondary',
    'Manager RH': 'default',
    'Manager Marketing et Communication': 'default',
    'Manager Finance et Comptabilité': 'default',
    'Manager Logistique': 'default',
    'Manager Système Informatique': 'default',
    'Manager Technique': 'default',
    'AdminImmobilier': 'default',
    'AgentTerrain': 'secondary',
    'Fournisseur': 'outline',
    'Prestataire': 'outline',
    'Responsable Comptable / Contrôleur de Gestion': 'default',
    'Responsable Achats': 'default',
    'Gestionnaire Fournisseurs': 'secondary',
    'Responsable Projets & Chantiers': 'default',
  };

  const labels: Record<UserRole, string> = {
    'ADMIN': 'Admin',
    'MANAGER': 'Manager',
    'COLLABORATEUR': 'Collaborateur',
    'Manager RH': 'Manager RH',
    'Manager Marketing et Communication': 'Manager M&C',
    'Manager Finance et Comptabilité': 'Manager F&C',
    'Manager Logistique': 'Manager Logistique',
    'Manager Système Informatique': 'Manager SI',
    'Manager Technique': 'Manager Technique',
    'AdminImmobilier': 'Directeur Immo',
    'AgentTerrain': 'Équipe Terrain',
    'Fournisseur': 'Fournisseur',
    'Prestataire': 'Prestataire',
    'Responsable Comptable / Contrôleur de Gestion': 'Resp. Compta/Gestion',
    'Responsable Achats': 'Resp. Achats',
    'Gestionnaire Fournisseurs': 'Gest. Fournisseurs',
    'Responsable Projets & Chantiers': 'Resp. Projets',
  }

  return (
    <Badge variant={variants[role] || 'secondary'} className="whitespace-nowrap">
      {labels[role] || role}
    </Badge>
  );
};
