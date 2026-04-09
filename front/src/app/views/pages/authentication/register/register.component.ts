import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { MainComponent } from '../../../../core/utils/main.component.classe';

// Custom validator for password match
function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password');
  const passwordConfirm = control.get('passwordConfirm');

  if (!password || !passwordConfirm) {
    return null;
  }

  return password.value === passwordConfirm.value ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent extends MainComponent implements OnInit {
  private fb = inject(FormBuilder);
  private toastr = inject(ToastrService);

  registerForm!: FormGroup;
  isLoading = false;
  showPassword = false;
  showPasswordConfirm = false;

  ngOnInit() {
    this.initForm();
  }

  private initForm() {
    this.registerForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      passwordConfirm: ['', [Validators.required, Validators.minLength(6)]]
    }, { validators: passwordMatchValidator });
  }

  get f() {
    return this.registerForm.controls;
  }

  getErrorMessage(field: string): string {
    const control = this.registerForm.get(field);
    if (!control || !control.errors) return '';

    if (control.errors['required']) {
      const fieldLabels: { [key: string]: string } = {
        'name': 'Le nom',
        'email': 'L\'email',
        'password': 'Le mot de passe',
        'passwordConfirm': 'La confirmation de mot de passe'
      };
      return `${fieldLabels[field] || 'Ce champ'} est requis.`;
    }
    if (control.errors['email']) {
      return 'Adresse email invalide.';
    }
    if (control.errors['minlength']) {
      return `Minimum ${control.errors['minlength'].requiredLength} caractères.`;
    }

    return 'Champ invalide.';
  }

  getFormErrorMessage(): string {
    if (this.registerForm.errors?.['passwordMismatch']) {
      return 'Les mots de passe ne correspondent pas.';
    }
    return '';
  }

  isFieldInvalid(field: string): boolean {
    const control = this.registerForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  togglePasswordConfirmVisibility() {
    this.showPasswordConfirm = !this.showPasswordConfirm;
  }

  onSubmit() {
    if (this.registerForm.invalid) {
      const errorMsg = this.getFormErrorMessage();
      if (errorMsg) {
        this.toastr.error(errorMsg);
      } else {
        this.toastr.error('Veuillez remplir correctement le formulaire');
      }
      return;
    }

    this.isLoading = true;
    const { name, email, password } = this.registerForm.value;

    this.authService.register({ name, email, password }).subscribe({
      next: (response: any) => {
        this.isLoading = false;
        if (response?.status === 200 || response?.success) {
          this.toastr.success('Inscription réussie! Redirection vers la connexion...');
          setTimeout(() => {
            this.router.navigate(['/auth/login']);
          }, 1500);
        } else {
          this.toastr.error(response?.message || 'Erreur lors de l\'inscription');
        }
      },
      error: (error) => {
        this.isLoading = false;
        const errorMsg = error?.error?.message || 'Erreur lors de l\'inscription';
        this.toastr.error(errorMsg);
        console.error('Register error:', error);
      }
    });
  }
}
