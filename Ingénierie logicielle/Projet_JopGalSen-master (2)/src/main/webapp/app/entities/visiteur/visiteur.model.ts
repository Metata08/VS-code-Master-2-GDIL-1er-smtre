export interface ICandidate {
  id: number;
  cv?: string | null;
}

export type NewCandidatee = Omit<Candidate, 'id'> & { id: null };
