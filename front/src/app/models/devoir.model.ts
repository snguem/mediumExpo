import { CoreModel } from '../core/models/core.model';

export class DevoirModel{
  id: number = 0;
  name: string = '';
  code: string = '';
  description?: string = '';
  type: string = 'individuel';
  active: boolean = true;
  clos: boolean = false;
  dateDebut?: string;
  dateFin?: string;
  profil_id: number = 0;
  createAt: string = new Date().toISOString();
  statut?: any;
  created_at?: string;
  updated_at?: string;
  evaluateur?: any;
  classes?: any[] = [];
  classDevoirs?: any[] = [];
  groupes?: any[] = [];
  ressources?: any[] = [];

  constructor(data?: Partial<DevoirModel>) {
    if (data) {
      Object.assign(this, data);
    }
  }
}
