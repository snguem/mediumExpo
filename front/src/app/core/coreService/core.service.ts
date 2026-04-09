import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ResponseModel, ErrorModel } from '../models/response.model';


@Injectable({
  providedIn: 'root'
})
export class CoreService<M> {

  baseUrl: string= environment.baseUrl;
  baseUri: string="";
  http : HttpClient;

  constructor(http : HttpClient) { 
    this.http = http;
  }

  private normalizeResponse<T>(response: T): T {
    if (response && typeof response === 'object') {
      const responseObject: any = response;

      if (responseObject.payload === undefined && responseObject.data !== undefined) {
        return {
          ...responseObject,
          payload: responseObject.data,
        } as T;
      }
    }

    return response;
  }

  create(datas:M):Observable<ResponseModel | ErrorModel>{
    return this.http.post<ResponseModel | ErrorModel>(`${this.baseUrl+this.baseUri}/create`,datas)
      .pipe(map((response) => this.normalizeResponse(response)));
  }
  
  update(id:number, datas:M):Observable<ResponseModel | ErrorModel>{
    return this.http.put<ResponseModel | ErrorModel>(`${this.baseUrl+this.baseUri}/${id}/update`,datas)
      .pipe(map((response) => this.normalizeResponse(response)));
  }
  
  getId(id:number):Observable<ResponseModel | ErrorModel>{
    return this.http.get<ResponseModel | ErrorModel>(`${this.baseUrl+this.baseUri}/${id}/get`)
      .pipe(map((response) => this.normalizeResponse(response)));
  }
  

  countAll(req?: any): Observable<ResponseModel | ErrorModel> {
    let parametres: HttpParams = new HttpParams()
    if(req){
      Object.entries(req).forEach(([cle, valeur] ) => {
        parametres = parametres.append(cle, valeur as any);
      });
    }
    return this.http.get<ResponseModel | ErrorModel>(
      `${this.baseUrl+this.baseUri}/count-all`,{
        params: parametres
      }
    ).pipe(map((response) => this.normalizeResponse(response)));
  }

  getAllList(req?: any): Observable<ResponseModel | ErrorModel> {
    let parametres: HttpParams = new HttpParams()
    if(req){
      Object.entries(req).forEach(([cle, valeur] ) => {
        parametres = parametres.append(cle, valeur as any);
      });
    }
    return this.http.get<ResponseModel | ErrorModel>(
      `${this.baseUrl+this.baseUri}/all-list`,{
        params: parametres
      }
    ).pipe(map((response) => this.normalizeResponse(response)));
  }

  getAll(req?: any): Observable<ResponseModel | ErrorModel> {
    let parametres: HttpParams = new HttpParams()
    if(req){
      const page = req?.page ?? 0;
      const size = req?.size ?? 100000;
      const sort = req?.sort ?? 'id,desc';

      Object.entries(req).forEach(([cle, valeur] ) => {
        if (cle !== "sort" && cle !== "page" && cle !== "size") {
          parametres = parametres.append(cle, valeur as any);
        }
      });

      return this.http.get<ResponseModel | ErrorModel>(
        `${this.baseUrl+this.baseUri}/all?page=${page}&size=${size}&sort=${sort}`,{
          params: parametres
        }
      ).pipe(map((response) => this.normalizeResponse(response)));
    }else{
      return this.http.get<ResponseModel | ErrorModel>(
        `${this.baseUrl+this.baseUri}/all?page=${0}&size=${100000}&sort=${'id,desc'}`)
        .pipe(map((response) => this.normalizeResponse(response)));
    }
  }

  delete(id: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl+this.baseUri}/${id}/delete`, {
      observe: 'response',
    });
  }

}
