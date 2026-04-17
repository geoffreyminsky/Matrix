import { licensePlans } from '../data'

export function LicensePanel() {
  return (
    <section className="mt-6 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
      <h2 className="text-3xl font-semibold text-slate-100">Licensing Options</h2>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {licensePlans.map((plan) => (
          <article
            key={plan.name}
            className={`rounded-xl border p-4 ${
              plan.highlighted
                ? 'border-blue-500 bg-blue-950/20'
                : 'border-slate-800 bg-slate-800/60'
            }`}
          >
            <h3 className="text-xl font-semibold text-slate-100">{plan.name}</h3>
            <p className="mt-1 text-4xl font-bold text-slate-100">{plan.price}</p>
            <ul className="mt-3 space-y-1.5">
              {plan.features.map((feature) => (
                <li key={feature} className="text-sm text-slate-400">
                  • {feature}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  )
}
