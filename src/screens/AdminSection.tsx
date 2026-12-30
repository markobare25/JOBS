import { PillTag } from '../components/Common';
import type { EmployerJobListing, EmployerSubmission } from '../types/models';

export function AdminSection({
  submissions,
  jobs,
  busy,
  onReviewSubmission,
  onReviewJob,
}: {
  submissions: EmployerSubmission[];
  jobs: EmployerJobListing[];
  busy: boolean;
  onReviewSubmission: (employerId: string, status: 'approved' | 'rejected') => void;
  onReviewJob: (jobId: string, status: 'approved' | 'rejected') => void;
}) {
  return (
    <div className="space-y-4">
      <h2 className="font-display text-[18px] font-bold text-[#071E46]">
        Employer Approvals ({submissions.length})
      </h2>

      {submissions.length === 0 ? (
        <div className="rounded-[20px] bg-white border border-[#E1E8F2] p-4.5">
          <p className="text-[13px] text-[#5B6B84]">No employer registration submissions yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {submissions.map((sub) => {
            const badge =
              sub.status === 'approved'
                ? { bg: 'bg-[#E8F5EE]', text: 'text-[#146C43]' }
                : sub.status === 'rejected'
                  ? { bg: 'bg-[#FEF2F2]', text: 'text-[#B91C1C]' }
                  : { bg: 'bg-[#FFF4E5]', text: 'text-[#8A4B08]' };
            const label = sub.status.charAt(0).toUpperCase() + sub.status.slice(1);
            return (
              <div
                key={sub.employerId}
                data-testid={`admin_submission_${sub.employerId.slice(0, 10)}`}
                className="rounded-[20px] bg-white border border-[#E1E8F2] p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-[15px] font-bold text-[#071E46] min-w-0 truncate">
                    {sub.companyName}
                  </h3>
                  <PillTag text={label} bgClass={badge.bg} textClass={badge.text} />
                </div>
                <p className="text-[12px] text-[#5B6B84]">
                  {sub.country}
                  {sub.city ? `, ${sub.city}` : ''} • {sub.industry}
                </p>
                <p className="text-[12px] text-[#071E46]">
                  Contact: {sub.contactName} ({sub.contactEmail})
                </p>
                {sub.registrationNumber && (
                  <p className="text-[12px] text-[#5B6B84]">Reg #: {sub.registrationNumber}</p>
                )}
                {sub.website && (
                  <p className="text-[12px] text-[#1250D8] break-all">Website: {sub.website}</p>
                )}
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    disabled={busy || sub.status === 'approved'}
                    onClick={() => onReviewSubmission(sub.employerId, 'approved')}
                    className="flex-1 min-h-[42px] rounded-full bg-[#071E46] hover:bg-[#0D2F6B] text-white text-[13px] font-bold px-4 py-2 transition-colors disabled:opacity-45 cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={busy || sub.status === 'rejected'}
                    onClick={() => onReviewSubmission(sub.employerId, 'rejected')}
                    className="flex-1 min-h-[42px] rounded-full border border-[#D4DFEE] hover:border-[#FECACA] hover:bg-[#FEF2F2] text-[#B91C1C] text-[13px] font-bold px-4 py-2 transition-colors disabled:opacity-45 cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <h2 className="font-display text-[18px] font-bold text-[#071E46] pt-2">
        Job Listing Reviews ({jobs.length})
      </h2>

      {jobs.length === 0 ? (
        <div className="rounded-[20px] bg-white border border-[#E1E8F2] p-4.5">
          <p className="text-[13px] text-[#5B6B84]">No employer-posted vacancies awaiting review.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => {
            const badge =
              job.approvalStatus === 'approved'
                ? { bg: 'bg-[#E8F5EE]', text: 'text-[#146C43]' }
                : job.approvalStatus === 'rejected'
                  ? { bg: 'bg-[#FEF2F2]', text: 'text-[#B91C1C]' }
                  : { bg: 'bg-[#EEF4FF]', text: 'text-[#1250D8]' };
            const label =
              job.approvalStatus.charAt(0).toUpperCase() + job.approvalStatus.slice(1);
            return (
              <div
                key={job.id || job.title}
                className="rounded-[20px] bg-white border border-[#E1E8F2] p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-[15px] font-bold text-[#071E46] min-w-0 truncate">
                    {job.title}
                  </h3>
                  <PillTag text={label} bgClass={badge.bg} textClass={badge.text} />
                </div>
                <p className="text-[12px] text-[#5B6B84]">
                  {job.companyName} • {job.location}
                </p>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    disabled={busy || job.approvalStatus === 'approved' || !job.id}
                    onClick={() => job.id && onReviewJob(job.id, 'approved')}
                    className="flex-1 min-h-[42px] rounded-full bg-[#071E46] hover:bg-[#0D2F6B] text-white text-[13px] font-bold px-4 py-2 transition-colors disabled:opacity-45 cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={busy || job.approvalStatus === 'rejected' || !job.id}
                    onClick={() => job.id && onReviewJob(job.id, 'rejected')}
                    className="flex-1 min-h-[42px] rounded-full border border-[#D4DFEE] hover:border-[#FECACA] hover:bg-[#FEF2F2] text-[#B91C1C] text-[13px] font-bold px-4 py-2 transition-colors disabled:opacity-45 cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
