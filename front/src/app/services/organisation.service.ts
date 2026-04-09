import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { CoreService } from '../core/coreService/core.service';
import { OrganisationModel } from '../models/organisation.model';
import { Observable, map } from 'rxjs';
import { ResponseModel, ErrorModel } from '../core/models/response.model';

@Injectable({
  providedIn: 'root'
})
export class OrganisationService extends CoreService<OrganisationModel> {

  constructor(http: HttpClient) {
    super(http);
    this.baseUri = 'organisations';
  }

  
  getAllByUserId(userId:number, req?: any): Observable<ResponseModel | ErrorModel> {
    let parametres: HttpParams = new HttpParams()
    if(req){
      Object.entries(req).forEach(([cle, valeur] ) => {
        if (cle !== "sort" && cle !== "page" && cle !== "size") {
          parametres = parametres.append(cle, valeur as any);
        }
      });

      return this.http.get<ResponseModel | ErrorModel>(
        `${this.baseUrl+this.baseUri}/all/user/${userId}?page=${req?.page}&size=${req?.size}&sort=${req?.sort}`,{
          params: parametres
        }
      );
    }else{
      return this.http.get<ResponseModel | ErrorModel>(
        `${this.baseUrl+this.baseUri}/all/user/${userId}?page=${0}&size=${100000}&sort=${'id,desc'}`);
    }
  }

}
