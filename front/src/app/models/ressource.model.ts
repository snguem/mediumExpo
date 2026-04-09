import { CoreModel } from '../core/models/core.model';


export class RessourceModel {
  id: number = 0;
  url: string = '';
  type: string = 'other';
  devoir_id?: number;
  restitution_id?: number;
  active: boolean = true;
  createAt: string = new Date().toISOString();
  statut?: any;
  created_at?: string;
  updated_at?: string;
  devoir?: any;
  restitution?: any;

}
