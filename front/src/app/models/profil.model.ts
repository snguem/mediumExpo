import { CoreModel } from '../core/models/core.model';

export class ProfilModel {
  id: number = 0;
  user_id: number = 0;
  organisation_id: number = 0;
  role: string = '';
  active: boolean = true;
  createAt: string = new Date().toISOString();
  statut?: any;
  created_at?: string;
  updated_at?: string;
  user?: any;
  organisation?: any;
  classes?: any[] = [];
  membreClasses?: any[] = [];
  membreGroupes?: any[] = [];
  devoirs?: any[] = [];
  evaluateurClasses?: any[] = [];

}

