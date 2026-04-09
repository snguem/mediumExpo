import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CoreService } from '../core/coreService/core.service';
import { RestitutionModel } from '../models/restitution.model';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class RestitutionService extends CoreService<RestitutionModel> {

  constructor(http: HttpClient) {
    super(http);
    this.baseUri = 'restitutions';
  }

  createWithFiles(data: any, files: File[], liens: string[] = []): Observable<any> {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (data[key] !== null && data[key] !== undefined) {
        formData.append(key, data[key]);
      }
    });
    files.forEach(file => formData.append('fichiers[]', file));
    liens.forEach(lien => { if (lien.trim()) formData.append('liens[]', lien.trim()); });
    return this.http.post(`${environment.baseUrl}restitutions/create`, formData);
  }

  updateWithFiles(id: number, data: any, files: File[], liens: string[] = [], deleteRessourceIds: number[] = []): Observable<any> {
    const formData = new FormData();
    formData.append('_method', 'PUT');
    Object.keys(data).forEach(key => {
      if (data[key] !== null && data[key] !== undefined) {
        formData.append(key, data[key]);
      }
    });
    files.forEach(file => formData.append('fichiers[]', file));
    liens.forEach(lien => { if (lien.trim()) formData.append('liens[]', lien.trim()); });
    deleteRessourceIds.forEach(rid => formData.append('delete_ressource_ids[]', rid.toString()));
    return this.http.post(`${environment.baseUrl}restitutions/${id}/update`, formData);
  }
}
