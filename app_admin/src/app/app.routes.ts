import { Routes } from '@angular/router';
import { EventListing } from './event-listing/event-listing';
import { AddEvent } from './add-event/add-event';
import { EditEvent } from './edit-event/edit-event';
import { Login } from './login/login';
import { ManageEvent } from './manage-event/manage-event';
import { Profile } from './profile/profile';
import { requireLogin, requireOrganizer } from './auth.guard';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'register', redirectTo: 'login', pathMatch: 'full' },
  { path: 'profile', component: Profile, canActivate: [requireLogin] },
  { path: 'events', component: EventListing, canActivate: [requireLogin, requireOrganizer] },
  { path: 'add-event', component: AddEvent, canActivate: [requireLogin, requireOrganizer] },
  { path: 'manage-event/:eventCode', component: ManageEvent, canActivate: [requireLogin, requireOrganizer] },
  { path: 'edit-event/:eventCode', component: EditEvent, canActivate: [requireLogin, requireOrganizer] },
  { path: '', redirectTo: 'profile', pathMatch: 'full' }
];
