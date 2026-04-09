import { CoreModel } from '../core/models/core.model';

export class GroupeModel {
  id: number = 0;
  name: string = '';
  code: string = '';
  devoir_id: number = 0;
  note: number = 0;
  avis?: string = '';
  active: boolean = true;
  createAt: string = new Date().toISOString();
  statut?: any;
  created_at?: string;
  updated_at?: string;
  devoir?: any;
  membreGroupes?: any[] = [];
  restitutions?: any[] = [];
  invitations?: any[] = [];
}
