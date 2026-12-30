import {
  collection,
  limit,
  onSnapshot,
  query,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebase';
import { logFirestoreError, OperationType } from './firestoreError';
import {
  employerJobToJobRecord,
  type EmployerJobListing,
  type JobRecord,
} from '../types/models';

export function observeApprovedJobs(
  onData: (jobs: JobRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'jobs';
  const q = query(collection(db, path), where('approvalStatus', '==', 'approved'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => {
        const data = d.data() as EmployerJobListing;
        return employerJobToJobRecord({ ...data, id: d.id });
      });
      onData(list);
    },
    (err) => {
      logFirestoreError(err, OperationType.LIST, path);
      onError?.(err);
    }
  );
}
