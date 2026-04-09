import { Component, inject, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { OrganisationService } from '../../../../services/organisation.service';

@Component({
  selector: 'app-organisation-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './organisation-form.component.html',
  styleUrl: './organisation-form.component.scss'
})
export class OrganisationFormComponent implements OnInit, OnDestroy {
  @Output() onSuccess = new EventEmitter<void>();
  @Output() onCancel = new EventEmitter<void>();

  private organisationService = inject(OrganisationService);
  private toastr = inject(ToastrService);
  private formBuilder = inject(FormBuilder);
  private destroy$ = new Subject<void>();

  organisationForm!: FormGroup;
  isLoading = false;

  ngOnInit() {
    this.initializeForm();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForm() {
    this.organisationForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['']
    });
  }

  submit() {
    if (this.organisationForm.invalid) {
      this.toastr.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    this.isLoading = true;
    const formData = this.organisationForm.value;

    this.organisationService.create(formData)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.isLoading = false;
          this.toastr.success('Organisation créée avec succès');
          this.onSuccess.emit();
        },
        error: (error) => {
          this.isLoading = false;
          this.toastr.error('Erreur lors de la création de l\'organisation');
          console.error('Error:', error);
        }
      });
  }

  cancel() {
    this.onCancel.emit();
  }
}
