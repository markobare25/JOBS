import type { JobFilterState, JobRecord } from '../types/models';
import { JobBoardView } from './JobBoardView';

export function OpportunityHubScreen({
  filters,
  filteredJobs,
  isLoadingJobs,
  visiblePageCount,
  savedIds,
  savedCount,
  onUpdateFilters,
  onClearFilters,
  onLoadMore,
  onMoreDetails,
  onToggleSaveJob,
  onOpenFeeGuide,
  onSaveAlert,
}: {
  filters: JobFilterState;
  filteredJobs: JobRecord[];
  isLoadingJobs?: boolean;
  visiblePageCount: number;
  savedIds: Set<string>;
  savedCount: number;
  onUpdateFilters: (patch: Partial<JobFilterState>) => void;
  onClearFilters: () => void;
  onLoadMore: () => void;
  onMoreDetails: (job: JobRecord) => void;
  onToggleSaveJob: (job: JobRecord) => void;
  onOpenFeeGuide?: () => void;
  onSaveAlert: (label: string) => void;
}) {
  return (
    <div className="w-full pb-4">
      <JobBoardView
        filters={filters}
        filteredJobs={filteredJobs}
        isLoadingJobs={isLoadingJobs}
        visiblePageCount={visiblePageCount}
        savedIds={savedIds}
        savedCount={savedCount}
        onUpdateFilters={onUpdateFilters}
        onClearFilters={onClearFilters}
        onLoadMore={onLoadMore}
        onMoreDetails={onMoreDetails}
        onToggleSaveJob={onToggleSaveJob}
        onOpenFeeGuide={onOpenFeeGuide}
        onSaveAlert={onSaveAlert}
      />
    </div>
  );
}
