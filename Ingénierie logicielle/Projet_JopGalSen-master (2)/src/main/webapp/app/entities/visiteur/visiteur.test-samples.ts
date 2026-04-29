
export const sampleWithRequiredData: ICandidatee = {
  id: 20078,
};

export const sampleWithPartialData: ICandidatee = {
  id: 7079,
  cv: 'sympathique délégation',
};

export const sampleWithFullData: ICandidatee = {
  id: 25471,
  cv: 'de peur que',
};

export const sampleWithNewData: NewCandidatee = {
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
