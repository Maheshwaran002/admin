import { Component, inject } from '@angular/core';
import { AuthService } from '../../service/auth.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { b2bCOnfig } from '../../static/info';
import { Router } from '@angular/router';
import { CredentialsService } from '../../service/credentials.service';
import { NavbarComponent } from '../navbar/navbar.component';

@Component({
  selector: 'app-b2b-config',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, NavbarComponent],
  templateUrl: './b2b-config.component.html',
  styleUrl: './b2b-config.component.scss',
})
export class B2bConfigComponent {
  constructor(
    private api: AuthService,
    private routes: Router,
    private credentials: CredentialsService
  ) {}

  originalData: any = {};
  editableData: any = {};

  originalChargesData: any = {}; // Store original charges
  editableChargesData: any = {}; // Editable charges

  originalNotesData: any = {};
  editableNotesData: any = {}; // Editable charges

  originalNotesData1: any = {};
  editableNotesData1: any = {}; // Editable charges

  originalProdData: any = {};
  editableProdData: any = {}; // Editable charges

  private snackbar = inject(MatSnackBar);
  ngOnInit() {
    this.loadConfig();
  }
  onRoute() {
    console.log('Inside');

    this.routes.navigateByUrl('/user');
    // this.credentials.clearCredentials();
  }

  loadConfig() {
    this.api.vangheeGetConfig().subscribe({
      next: (res) => {
        // console.log("API Response:", res);

        if (res.code === 300) {
          const {
            code,
            value: {
              configurations: { options, charges, notes },
              prodEnv,
              cubEnv,
              uatEnv,
            },
            response,
          } = res;

          this.originalData = options
            ? JSON.parse(JSON.stringify(options))
            : {};
          this.editableData = options
            ? JSON.parse(JSON.stringify(options))
            : {};

          this.originalChargesData = charges
            ? JSON.parse(JSON.stringify(charges))
            : {};
          this.editableChargesData = charges
            ? JSON.parse(JSON.stringify(charges))
            : {};

          this.originalNotesData = notes
            ? JSON.parse(JSON.stringify(notes))
            : {};
          this.editableNotesData = notes
            ? JSON.parse(JSON.stringify(notes))
            : {};

          this.originalNotesData1 = res.value.notes
            ? JSON.parse(JSON.stringify(res.value.notes))
            : {};
          this.editableNotesData1 = res.value.notes
            ? JSON.parse(JSON.stringify(res.value.notes))
            : {};

          this.originalProdData = prodEnv
            ? JSON.parse(JSON.stringify(prodEnv))
            : {};
          this.editableProdData = prodEnv
            ? JSON.parse(JSON.stringify(prodEnv))
            : {};

          // console.log("Editable Charges Data:", this.editableChargesData);
          // console.log("Editable Options Data:", this.editableData);
          // console.log("Editable notes Data:", this.editableNotesData);
          // console.log("Editable notes Data1:", this.editableNotesData1);
          // console.log("Editable notes Data1:", this.editableProdData);
        } else {
          this.snackbar.open(res.message, 'x', {
            duration: 3000,
            panelClass: ['error-snackbar'],
          });
        }
      },
      error: (error) => {
        // console.log('Error:', error);
        this.snackbar.open(
          'Failed to load configuration',
          ':heavy_multiplication_x:',
          {
            duration: 3000,
            panelClass: ['error-snackbar'],
          }
        );
      },
    });
  }
  getKeys(obj: any): string[] {
    return obj ? Object.keys(obj) : [];
  }

  saveConfig() {
    const payload = {
      configurations: {
        options: this.editableData,
        charges: this.editableChargesData, // Ensure charges are included
        notes: this.editableNotesData,
      },
      notes: this.editableNotesData1,
      prodEnv: this.editableProdData,
    };
    // console.log(payload)
    // return payload;
    // const payload=b2bCOnfig;
    // console.log("Payload before saving:", JSON.stringify(payload, null, 2)); // Debugging log

    this.api.vangheeSaveConfig(payload).subscribe({
      next: (res) => {
        // console.log("Save API Response:", res);
        this.loadConfig();
        this.snackbar.open(res.message, 'X', {
          duration: 3000,
          panelClass: ['success-snackbar'],
        });
      },
      error: (error) => {
        // console.log("Save Error:", error);
        this.snackbar.open(
          error.error?.message || 'Failed to save configuration',
          ':heavy_multiplication_x:',
          {
            duration: 3000,
            panelClass: ['error-snackbar'],
          }
        );
      },
    });
  }
}
