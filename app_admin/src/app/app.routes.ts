import { Routes } from '@angular/router';
import { EventListing } from './event-listing/event-listing';
import { AddEvent } from './add-event/add-event';
import { EditEvent } from './edit-event/edit-event';
import { Login } from './login/login';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: '', component: EventListing },
  { path: 'add-event', component: AddEvent },
  { path: 'edit-event/:eventCode', component: EditEvent }
];
