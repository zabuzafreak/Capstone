import { Routes } from '@angular/router';
import { EventListing } from './event-listing/event-listing';
import { AddEvent } from './add-event/add-event';
import { EditEvent } from './edit-event/edit-event';
import { Login } from './login/login';
import { ManageEvent } from './manage-event/manage-event';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'register', redirectTo: 'login', pathMatch: 'full' },
  { path: '', component: EventListing },
  { path: 'add-event', component: AddEvent },
  { path: 'manage-event/:eventCode', component: ManageEvent },
  { path: 'edit-event/:eventCode', component: EditEvent }
];
