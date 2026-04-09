import { CoreModel } from '../core/models/core.model';

export class EvaluateurClasseModel  {
  id: number = 0;
  classe_id: number = 0;
  profil_id: number = 0;
  active: boolean = true;
  createAt: string = new Date().toISOString();
  statut?: any;
  created_at?: string;
  updated_at?: string;
  classe?: any;
  profil?: any;

}
