import { CoreModel } from '../core/models/core.model';

export class OrganisationModel {
  id: number = 0;
  name: string = '';
  code: string = '';
  logo?: string = '';
  active: boolean = true;
  createAt: string = new Date().toISOString();
  statut?: any;
  created_at?: string;
  updated_at?: string;
  profils?: any[] = [];
  classes?: any[] = [];
  user_profil:any;

}
