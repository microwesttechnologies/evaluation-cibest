import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import {
  IonChip,
  IonLabel,
  IonIcon,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { funnelOutline } from 'ionicons/icons';

import { Category } from '../../../core/domain/models/category.model';

addIcons({ funnelOutline });

@Component({
  selector: 'app-task-filter',
  templateUrl: './task-filter.component.html',
  styleUrls: ['./task-filter.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonChip, IonLabel, IonIcon],
})
export class TaskFilterComponent {
  readonly categories = input<Category[]>([]);
  readonly selectedCategoryId = input<string | 'all'>('all');

  readonly filterChange = output<string | 'all'>();

  select(categoryId: string | 'all'): void {
    this.filterChange.emit(categoryId);
  }
}
