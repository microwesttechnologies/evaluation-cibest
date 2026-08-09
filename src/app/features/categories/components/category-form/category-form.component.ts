import {
  ChangeDetectionStrategy,
  Component,
  effect,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonInput,
  IonIcon,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';

import { Category } from '../../models/category.model';

addIcons({ closeOutline });

export type CategoryFormValue = {
  name: string;
};

@Component({
  selector: 'app-category-form',
  templateUrl: './category-form.component.html',
  styleUrls: ['./category-form.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    IonButton,
    IonInput,
    IonIcon,
  ],
})
export class CategoryFormComponent {
  readonly category = input<Category | null>(null);
  readonly embedded = input(false);

  readonly dismiss = output<void>();
  readonly save = output<CategoryFormValue>();

  readonly name = signal('');

  constructor() {
    effect(() => {
      this.name.set(this.category()?.name ?? '');
    });
  }

  get isEdit(): boolean {
    return this.category() !== null;
  }

  get canSave(): boolean {
    return this.name().trim().length > 0;
  }

  onDismiss(): void {
    this.dismiss.emit();
  }

  onSave(): void {
    if (!this.canSave) {
      return;
    }

    this.save.emit({ name: this.name().trim() });
  }
}
