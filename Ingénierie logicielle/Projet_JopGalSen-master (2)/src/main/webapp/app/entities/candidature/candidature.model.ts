import { IOffre } from 'app/entities/offre/offre.model';
import dayjs from 'dayjs/esm';

export interface ICandidature {
  id: number;
  motivationLetter?: string | null;
  cvFileUrl?: string | null;
  dateCandidature?: dayjs.Dayjs | null;
  Candidate?: Candidate | null;
  offre?: IOffre | null;
}

export type NewCandidature = Omit<ICandidature, 'id'> & { id: null };
