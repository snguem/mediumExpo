import { CoreModel } from '../core/models/core.model';

export class UserModel {
  id: number = 0;
  name: string = '';
  email: string = '';
  password?: string = '';
  role?: string = '';
  createAt: string = new Date().toISOString();
  active: boolean = true;
  statut?: any;
  created_at?: string;
  updated_at?: string;
  profils?: any[] = [];

}
