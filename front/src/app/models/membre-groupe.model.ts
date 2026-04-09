import { CoreModel } from '../core/models/core.model';

export class MembreGroupeModel{
  id: number = 0;
  groupe_id: number = 0;
  profil_id: number = 0;
  active: boolean = true;
  date_adhesion?: string;
  note: number = 0;
  avis?: string = '';
  createAt: string = new Date().toISOString();
  statut?: any;
  created_at?: string;
  updated_at?: string;
  groupe?: any;
  profil?: any;
  restitutions?: any[] = [];

}
