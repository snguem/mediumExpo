import { AbstractControl, FormGroup} from '@angular/forms';
import { MainComponent } from '../utils/main.component.classe';
import { Directive, EventEmitter, OnInit, Output } from '@angular/core';

@Directive()
export abstract class CoreFormComponent extends MainComponent implements OnInit{

  form!:FormGroup;
  filtres?:any;
  // 
  title:string = "Nouveau"
  isUpdate:boolean = false;
  isSearch:boolean = false;
  @Output() search: EventEmitter<any> = new EventEmitter();
  // 
  
  constructor(){
    super()
  }
  
  ngOnInit(): void {
      if (this.isSearch) {
      this.title = "Filtres";
      }
  }

  get f(): { [key: string]: AbstractControl } {
    return this.form.controls;
  }

  isFieldInvalid(field: string): boolean {
    const control = this.form.get(field);
    return control ? control.invalid && (control.dirty || control.touched) : false;
  }

  getErrorMessage(field: string): string {
    const control = this.form.get(field);
    if (!control || !control.errors) return '';

    if (control.errors['required']) {
      return 'Ce champ est obligatoire.';
    }
    if (control.errors['min']) {
      return `Au minimun: ${control.errors['min'].min}.`;
    }
    if (control.errors['minlength']) {
      return `Au minimun: ${control.errors['minlength'].requiredLength} caracteres.`;
    }
    if (control.errors['maxlength']) {
      return `Au maximun: ${control.errors['maxlength'].requiredLength} caracteres.`;
    }
    if (control.errors['email']) {
      return `Le mail est invalide.`;
    }

    return 'Champ invalide.';
  }

  abstract initForm(): void;
// 
  
  abstract save(): void;
  
  abstract update(): void;
    
  chercher(): void {
    this.closeDialog(this.form.value)
  }
  
}
