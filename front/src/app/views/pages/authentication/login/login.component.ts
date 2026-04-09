import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { MainComponent } from '../../../../core/utils/main.component.classe';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent extends MainComponent {
  private fb = inject(FormBuilder);
  private toastr = inject(ToastrService);

  loginForm!: FormGroup;
  isLoading = false;
  showPassword = false;

  constructor() {
    super();
    this.initForm();
  }

  private initForm() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  get f() {
    return this.loginForm.controls;
  }

  getErrorMessage(field: string): string {
    const control = this.loginForm.get(field);
    if (!control || !control.errors) return '';

    if (control.errors['required']) {
      return `${field === 'email' ? 'Email' : 'Mot de passe'} est requis.`;
    }
    if (control.errors['email']) {
      return 'Adresse email invalide.';
    }
    if (control.errors['minlength']) {
      return `Minimum ${control.errors['minlength'].requiredLength} caractères.`;
    }

    return 'Champ invalide.';
  }

  isFieldInvalid(field: string): boolean {
    const control = this.loginForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {
    if (this.loginForm.invalid) {
      this.toastr.error('Veuillez remplir correctement le formulaire');
      return;
    }

    this.isLoading = true;
    this.authService.login(this.loginForm.value).subscribe({
      next: (response: any) => {
        this.isLoading = false;
        if (response.success) {
          this.toastr.success('Connexion réussie');
          this.router.navigate(['/dashboard']);
        } else {
          this.toastr.error(response.message || 'Erreur de connexion');
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.toastr.error('Identifiants incorrects');
        console.error('Login error:', error);
      }
    });
  }
}
