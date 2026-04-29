import { HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { EMPTY, Observable, of } from 'rxjs';
import { mergeMap } from 'rxjs/operators';

import { CandidateeService } from '../service/Candidate.service';

const CandidateResolve = (route: ActivatedRouteSnapshot): Observable<null | Candidate> => {
  const id = route.params.id;
  if (id) {
    return inject(CandidateeService)
      .find(id)
      .pipe(
        mergeMap((Candidate: HttpResponse<Candidate>) => {
          if (Candidate.body) {
            return of(Candidate.body);
          }
          inject(Router).navigate(['404']);
          return EMPTY;
        }),
      );
  }
  return of(null);
};

export default CandidateResolve;
