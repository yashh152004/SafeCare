export { AccessRequestsPage } from './pages/AccessRequestsPage';
export { PendingRequestsPage } from './pages/PendingRequestsPage';
export { ApprovalHistoryPage } from './pages/ApprovalHistoryPage';
export { ApprovalRulesPlaceholder } from './components/ApprovalRulesPlaceholder';
export { PendingApprovalsPanel } from './components/PendingApprovalsPanel';
export { ApprovalHistoryPanel } from './components/ApprovalHistoryPanel';
export { CertificatePreviewModal } from './components/CertificatePreviewModal';
export { approvalService } from './services/approvalService';
export { useApprovalsPlaceholder } from './hooks/useApprovalsPlaceholder';
export type {
  ApprovalDecision,
  ApprovalVotePayload,
  ApprovalVoteRecord,
  DoctorApprovalRequest,
} from './types';
