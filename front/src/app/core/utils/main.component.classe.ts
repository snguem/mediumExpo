import { ToastrService } from "ngx-toastr";
import { APP_STATUS } from "./constantes";
import { Dialog, DialogRef } from "@angular/cdk/dialog";
import { inject } from "@angular/core";
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from "../auth/auth.service";
import { ResponseModel } from "../models/response.model";
import { MetadataModel } from "../models/metadata.model";
import { Helper } from "./helper";
import { environment } from '../../environments/environment';

export class MainComponent{

    constructor(
    ){
        // if (this.authService.isTokenExpired()) {
        //     console.log(this.authService.currentUserValue, this.authService.isTokenExpired())
        //     this.authService.logout()
        //     this.router.navigateByUrl("/login?exp=true")
        // }
    }

    isLoad:boolean = false;
    isLoadError:boolean = false;
    isRequeteSuccessed:boolean = false;
    loadErrorMessage:string = "Impossible de se connecter au serveur";
    messageRequete:string = "";
    filtre:any = {
        "nom": "",
        "active": true,
        "page": 0,
        "size": 20,
        "sort": "createAt,id,desc"
    };
    displayColumns:string[] = [];
    // 
    metadata:MetadataModel={
        number: 0,
        size: 20,
        totalElements: 0,
        totalPages: 0
    };
    helper=Helper;
    // injection
    dialog = inject(Dialog);
    dialogRef = inject(DialogRef, {optional:true});
    router = inject(Router)
    activedRouter = inject(ActivatedRoute)
    authService:AuthService=inject(AuthService);
    notif:ToastrService=inject(ToastrService);
    env=environment
    // 
    min = (a:number, b:number) => Math.min(a, b);
    max = (a:number, b:number) => Math.max(a, b);
    
    delay_call = (time:number =30000) => setTimeout(() => {
        if (this.isLoad) {
            this.isLoad = false;
            this.isLoadError = true;

            this.notif.error("Erreur de réseaux. Veuillez réessayer plus tard")
        }
    }, time);

    reload = (time:number =5000) => setTimeout(() => {
        window.location.reload()
    }, time);

    requete_analyse(data:ResponseModel) {
        this.isRequeteSuccessed = false;
        this.messageRequete = data.message
        // this.notif.clear()
        if (data?.status === APP_STATUS.ok) {
            this.isLoad =false;
            this.isRequeteSuccessed = true;
        }else if (data?.status === APP_STATUS.account_locked) {
            this.authService.logout()
            this.dialog.closeAll()
            // this.messageRequete = data.message
        }else if (data?.status === APP_STATUS.reference_dupliquer) {
            // this.messageRequete = data.message
        }else if (data?.status === APP_STATUS.identifiant_iccorrect) {
            // this.messageRequete = data.message
        }else if (data.status === APP_STATUS.exception) {
            this.messageRequete = "Une erreur est survenue"
        }else if (data.status === APP_STATUS.non_identifier) {
            this.router.navigate(['/login'], 
                { queryParams: { returnUrl: this.activedRouter.snapshot.queryParams['returnUrl'] }
            });
            return ;
        }
    };

    closeDialog(value:any) {
        this.dialogRef!.close(value);
    }


}
