import { CoreModel } from '../core/models/core.model';

export class InvitationModel {
  id: number = 0;
  name: string = '';
  message?: string = '';
  type?: string = '';
  createur_mail?: string = '';
  email_destinataire?: string = '';
  role?: string = '';
  active: boolean = true;
  confirmer: boolean = false;
  devoir_id?: number;
  groupe_id?: number;
  user_id?: number;
  createAt: string = new Date().toISOString();
  statut?: any;
  created_at?: string;
  updated_at?: string;
  devoir?: any;
  groupe?: any;
  user?: any;
}
