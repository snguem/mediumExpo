import { CoreModel } from '../core/models/core.model';

export class ClasseModel{
  id: number = 0;
  name: string = '';
  code: string = '';
  organisation_id: number = 0;
  profil_id: number = 0;
  active: boolean = true;
  createAt: string = new Date().toISOString();
  statut?: any;
  created_at?: string;
  updated_at?: string;
  organisation?: any;
  attache?: any;
  membreClasses?: any[] = [];
  evaluateurClasses?: any[] = [];
  devoirs?: any[] = [];
  classDevoirs?: any[] = [];

  constructor(data?: Partial<ClasseModel>) {
    if (data) {
      Object.assign(this, data);
    }
  }
}
