const steps = ['Nhân vật', 'Mục tiêu', 'Quốc gia', 'Nghề nghiệp']

export default function SetupSteps({ current }) {
  return (
    <ol className="setup-steps" aria-label="Các bước bắt đầu">
      {steps.map((step, index) => <li key={step} aria-current={current === index ? 'step' : undefined}><span>{index + 1}</span>{step}</li>)}
    </ol>
  )
}
