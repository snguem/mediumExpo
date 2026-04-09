export class RestitutionModel {
  id: number = 0;
  groupe_id?: number;
  membre_groupe_id?: number;
  profil_id?: number;
  devoir_id?: number;
  date?: string;
  description?: string = '';
  note?: number;
  active: boolean = true;
  created_at?: string;
  updated_at?: string;
  groupe?: any;
  membre_groupe?: any;
  profil?: any;
  devoir?: any;
  ressources?: any[];
}
