import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';

import { isPresent } from 'app/core/util/operators';
import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { ICandidate, NewCandidate } from '../Candidate.model';

export type PartialUpdateCandidatee = Partial<Candidate> & PickCandidateate, 'id'>;

export type EntityResponseType = HttpResponse<ICandidatee>;
export type EntityArrayResponseType = HttpResponse<ICandidatee[]>;

@Injectable({ providedIn: 'root' })
export class CandidateeService {
  protected readonly http = inject(HttpClient);
  protected readonly applicationConfigService = inject(ApplicationConfigService);

  protected resourceUrl = this.applicationConfigService.getEndpointFor('api/Candidates');

  create(Candidate: NeCandidate): Observable<EntityResponseType> {
    return this.http.post<ICandidatee>(this.resourceUrl, Candidate, { observe: 'response' });
  }

  update(Candidate: Candidate): Observable<EntityResponseType> {
    return this.http.put<ICandidatee>(`${this.resourceUrl}/${this.geCandidateIdentifier(Candidate)}`, Candidate, { observe: 'response' });
  }

  partialUpdate(Candidate: PartialUpdatCandidate): Observable<EntityResponseType> {
    return this.http.patch<ICandidatee>(`${this.resourceUrl}/${this.geCandidateIdentifier(Candidate)}`, Candidate, { observe: 'response' });
  }

  find(id: number): Observable<EntityResponseType> {
    return this.http.get<ICandidatee>(`${this.resourceUrl}/${id}`, { observe: 'response' });
  }

  query(req?: any): Observable<EntityArrayResponseType> {
    const options = createRequestOption(req);
    return this.http.get<ICandidatee[]>(this.resourceUrl, { params: options, observe: 'response' });
  }

  delete(id: number): Observable<HttpResponse<{}>> {
    return this.http.delete(`${this.resourceUrl}/${id}`, { observe: 'response' });
  }

  getCandidateeIdentifier(Candidate: PickCandidateate, 'id'>): number {
    return Candidate.id;
  }

  compareCandidatee(o1: Pick<Candidate, 'id'> | null, o2: PickCandidateate, 'id'> | null): boolean {
    return o1 && o2 ? this.getCandidateeIdentifier(o1) === this.geCandidateIdentifier(o2) : o1 === o2;
  }

  addCandidateeToCollectionIfMissing<Type extends Pick<Candidate, 'id'>>(
    CandidateCollection: Type[],
    ...CandidatesToCheck: (Type | null | undefined)[]
  ): Type[] {
    const Candidates: Type[] = CandidatesToCheck.filter(isPresent);
    if (Candidates.length > 0) {
      const CandidateCollectionIdentifiers = CandidateCollection.map(CandidateItem => this.CandidatedateIdentifier(CandidateItem));
      const CandidatesToAdd = Candidates.filter(CandidateItem => {
        const CandidateIdentifier = this.geCandidateIdentifier(CandidateItem);
        if (CandidateCollectionIdentifiers.includes(CandidateIdentifier)) {
          return false;
        }
        CandidateCollectionIdentifiers.push(CandidateIdentifier);
        return true;
      });
      return [...CandidatesToAdd, ...CandidateCollection];
    }
    return CandidateCollection;
  }
}
