'use client';

import {useApproverName} from './useApproverName';

export function ApproverField() {
  const [approverName, setApproverName] = useApproverName();

  return (
    <label className={`field ${approverName.trim() === '' ? 'field-needs-input' : ''}`}>
      <span className="field-label">Approving as</span>
      <input
        className="text-input"
        value={approverName}
        onChange={(event) => setApproverName(event.target.value)}
        placeholder="Your name, needed to approve"
        maxLength={100}
      />
    </label>
  );
}
