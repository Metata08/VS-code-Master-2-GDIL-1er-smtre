import { Routes } from '@angular/router';

import { ASC } from 'app/config/navigation.constants';
import { UserRouteAccessService } from 'app/core/auth/user-route-access.service';

const CandidateRoute: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/Candidate.component').then(m => mCandidateComponent),
    data: {
      defaultSort: `id,${ASC}`,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/view',
    loadComponent: () => import('./detail/Candidate-detail.component').then(m => mCandidateDetailComponent),
    resolve: {
      Candidate:CandidateResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: 'new',
    loadComponent: () => import('./update/Candidate-update.component').then(m => mCandidateUpdateComponent),
    resolve: {
      Candidate:CandidateResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./update/Candidate-update.component').then(m => mCandidateUpdateComponent),
    resolve: {
      Candidate:CandidateResolve,
    },
    canActivate: [UserRouteAccessService],
  },
];

export default CandidateRoute;
