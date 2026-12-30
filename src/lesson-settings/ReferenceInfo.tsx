import { Info } from 'lucide-react'

interface ReferenceInfoProps {
  label: string
  reference: string
  help?: string
}

export function ReferenceInfo({ label, reference, help }: ReferenceInfoProps) {
  return (
    <details className="lesson-reference-info">
      <summary aria-label={`Information about ${label}`}>
        <Info size={16} aria-hidden="true" />
      </summary>
      <div className="lesson-reference-content">
        {help && <p>{help}</p>}
        <p className="lesson-item-kind">{reference}</p>
      </div>
    </details>
  )
}
