import RiskBadge from './RiskBadge'
import { HiOutlineCheckCircle, HiOutlineXCircle } from 'react-icons/hi2'

export default function VerificationTable({ data = [], onApprove, onReject }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-slate-100">
            <th className="table-th">Student</th>
            <th className="table-th">Reason</th>
            <th className="table-th">Risk Score</th>
            <th className="table-th">Time</th>
            <th className="table-th text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {data.length === 0 && (
            <tr><td colSpan={5} className="text-center py-8 text-sm text-slate-400">No pending verifications</td></tr>
          )}
          {data.map((row) => (
            <tr key={row.id} className="hover:bg-slate-50/60 transition-colors">
              <td className="table-td">
                <p className="font-medium text-slate-800">{row.student}</p>
                <p className="text-xs text-slate-400">{row.rollNumber}</p>
              </td>
              <td className="table-td">
                <span className="inline-flex items-center bg-amber-50 text-amber-700 text-xs px-2 py-0.5 rounded-full border border-amber-200">{row.reason}</span>
              </td>
              <td className="table-td">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-sm text-slate-700">{row.riskScore}</span>
                  <RiskBadge score={row.riskScore} size="xs" />
                </div>
              </td>
              <td className="table-td text-slate-400 text-xs">{row.time}</td>
              <td className="table-td text-right">
                <div className="flex items-center justify-end gap-2">
                  <button onClick={() => onApprove?.(row.id)} className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-lg transition-colors">
                    <HiOutlineCheckCircle size={13} /> Approve
                  </button>
                  <button onClick={() => onReject?.(row.id)} className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 px-2.5 py-1 rounded-lg transition-colors">
                    <HiOutlineXCircle size={13} /> Reject
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
